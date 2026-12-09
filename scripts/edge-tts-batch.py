import asyncio
import json
import os
import sys
import edge_tts

MP3_MIN_BYTES = 800


def normalize_for_tts(text: str) -> str:
    import re
    text = text.replace("\u00A0", " ")
    text = re.sub(r"\s*[–—]\s*", ", ", text)
    text = text.replace("«", "").replace("»", "")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def is_valid_mp3(path: str) -> bool:
    try:
        size = os.path.getsize(path)
        if size < MP3_MIN_BYTES:
            return False
        with open(path, "rb") as f:
            head = f.read(3)
        if len(head) < 3:
            return False
        has_id3 = head[0] == 0x49 and head[1] == 0x44 and head[2] == 0x33
        has_sync = head[0] == 0xFF and (head[1] & 0xE0) == 0xE0
        return has_id3 or has_sync
    except OSError:
        return False


async def compress_with_lame(raw_path: str, tmp_path: str) -> None:
    proc = await asyncio.create_subprocess_exec(
        "lame",
        "--mp3input",
        "-m",
        "m",
        "--resample",
        "24",
        "-b",
        "32",
        "-q",
        "2",
        "--quiet",
        raw_path,
        tmp_path,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    _, stderr = await asyncio.wait_for(proc.communicate(), timeout=30)
    if proc.returncode != 0:
        raise RuntimeError(f"lame failed ({proc.returncode}): {stderr.decode('utf-8', 'ignore')}")


async def process_one(
    sem: asyncio.Semaphore,
    item: dict,
    voice: str,
    rate: str,
    use_lame: bool,
) -> None:
    file_name = item["file"]
    out_path = item["outPath"]
    raw_path = f"{out_path}.raw.mp3"
    tmp_path = f"{out_path}.tmp.mp3"
    tts_text = normalize_for_tts(item["text"])

    async with sem:
        last_err = None
        for attempt in range(1, 5):
            try:
                communicate = edge_tts.Communicate(tts_text, voice, rate=rate)
                await asyncio.wait_for(communicate.save(raw_path), timeout=35)
                if use_lame:
                    await compress_with_lame(raw_path, tmp_path)
                    try:
                        os.remove(raw_path)
                    except OSError:
                        pass
                else:
                    os.replace(raw_path, tmp_path)

                if not is_valid_mp3(tmp_path):
                    raise RuntimeError(f"Invalid or too small MP3 output for {file_name}")

                os.replace(tmp_path, out_path)
                size = os.path.getsize(out_path)
                print(
                    json.dumps({"ok": True, "file": file_name, "size": size}, ensure_ascii=False),
                    flush=True,
                )
                return
            except Exception as exc:
                last_err = exc
                for p in (raw_path, tmp_path):
                    if os.path.exists(p):
                        try:
                            os.remove(p)
                        except OSError:
                            pass
                if attempt < 4:
                    await asyncio.sleep(1.5 * attempt)

        raise RuntimeError(f"Failed to generate {file_name}: {last_err}")


async def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Usage: python3 scripts/edge-tts-batch.py <manifest.json>")

    with open(sys.argv[1], "r", encoding="utf-8") as f:
        payload = json.load(f)

    items = payload["items"]
    voice = payload["voice"]
    rate = payload["rate"]
    use_lame = bool(payload.get("useLame", True))
    concurrency = int(payload.get("concurrency", 6))

    sem = asyncio.Semaphore(max(1, concurrency))
    tasks = [
        asyncio.create_task(process_one(sem, item, voice, rate, use_lame))
        for item in items
    ]
    try:
        await asyncio.gather(*tasks)
    except Exception:
        for t in tasks:
            if not t.done():
                t.cancel()
        raise


if __name__ == "__main__":
    asyncio.run(main())
