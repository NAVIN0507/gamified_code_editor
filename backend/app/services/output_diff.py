def compare_outputs(expected: str, actual: str) -> str:
    if expected.strip() == actual.strip():
        return "MATCH"
    exp_lines = expected.strip().splitlines()
    act_lines = actual.strip().splitlines()
    if len(exp_lines) != len(act_lines):
        return "LINE_COUNT_MISMATCH"
    for i, (e, a) in enumerate(zip(exp_lines, act_lines)):
        if e.strip() != a.strip():
            if sorted(e.split()) == sorted(a.split()):
                return "ORDERING_ISSUE"
            return f"MISMATCH_AT_LINE_{i+1}"
    return "GENERIC_MISMATCH"
