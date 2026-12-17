import sys, pcbnew, re, collections
b = pcbnew.LoadBoard(sys.argv[1])
out = sys.argv[2]
ok = pcbnew.WriteDRCReport(b, out, pcbnew.EDA_UNITS_MILLIMETRES, True)
t = open(out).read()
kinds = collections.Counter(re.findall(r"^\[(\w+)\]", t, re.M))
print("drc", ok, dict(kinds))
