def detect_constraint_issues(stderr: str, log: str) -> str:
    text = (stderr or "") + " " + (log or "")
    text = text.lower()
    if "index out of range" in text or "indexerror" in text:
        return "INDEX_ERROR"
    if "recursion" in text:
        return "RECURSION_DEPTH"
    if "overflow" in text:
        return "OVERFLOW"
    if "null" in text or "none" in text:
        return "NULL_POINTER"
    return "NONE"
