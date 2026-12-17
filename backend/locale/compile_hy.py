import struct
from pathlib import Path


def unquote(value):
    if not (value.startswith('"') and value.endswith('"')):
        return ""
    inner = value[1:-1]
    out = []
    index = 0
    while index < len(inner):
        char = inner[index]
        if char == "\\" and index + 1 < len(inner):
            nxt = inner[index + 1]
            out.append({"n": "\n", "t": "\t", "r": "\r", "\\": "\\", '"': '"'}.get(nxt, nxt))
            index += 2
            continue
        out.append(char)
        index += 1
    return "".join(out)


def parse_po(text):
    pairs = []
    msgid = None
    msgstr = None
    mode = None
    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("msgid "):
            if msgid is not None and msgstr is not None:
                pairs.append((msgid, msgstr))
            mode = "id"
            msgid = unquote(line[6:].strip())
            msgstr = None
        elif line.startswith("msgstr "):
            mode = "str"
            msgstr = unquote(line[7:].strip())
        elif line.startswith('"') and line.endswith('"') and mode == "id":
            msgid += unquote(line)
        elif line.startswith('"') and line.endswith('"') and mode == "str":
            msgstr += unquote(line)
    if msgid is not None and msgstr is not None:
        pairs.append((msgid, msgstr))
    return pairs


def write_mo(pairs, path):
    pairs = sorted({msgid: msgstr for msgid, msgstr in pairs}.items())
    ids = [msgid.encode("utf-8") + b"\x00" for msgid, _ in pairs]
    strs = [msgstr.encode("utf-8") + b"\x00" for _, msgstr in pairs]
    count = len(pairs)
    keystart = 28 + count * 16
    koff = keystart
    voff = keystart + sum(len(item) for item in ids)
    ktable = []
    vtable = []
    for key, value in zip(ids, strs):
        ktable.append(struct.pack("<II", len(key) - 1, koff))
        vtable.append(struct.pack("<II", len(value) - 1, voff))
        koff += len(key)
        voff += len(value)
    header = struct.pack("<Iiiiiii", 0x950412DE, 0, count, 28, 28 + count * 8, 0, 0)
    data = header + b"".join(ktable) + b"".join(vtable) + b"".join(ids) + b"".join(strs)
    path.write_bytes(data)
    return count, len(data)


root = Path(__file__).resolve().parent
source = root / "hy" / "LC_MESSAGES" / "django.po"
target = root / "hy" / "LC_MESSAGES" / "django.mo"
count, size = write_mo(parse_po(source.read_text(encoding="utf-8")), target)
print(f"{count} entries, {size} bytes")
