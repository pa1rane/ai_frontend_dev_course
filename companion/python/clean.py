def clean(records):
    return [{**r, "text": r["text"].strip()} for r in records
            if isinstance(r.get("text"), str) and r["text"].strip()]
if __name__ == "__main__":
    print(clean([{"id": 1, "text": " hello "}, {"id": 2, "text": " "}]))
