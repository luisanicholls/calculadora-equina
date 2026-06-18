with open("index.html", "r") as f:
    lines = f.readlines()

start_idx = -1
end_idx = -1
for i, line in enumerate(lines):
    if "<!-- MOVED CONTENT: Form & Grid -->" in line:
        start_idx = i
    if "<!-- CLIENT EDIT MODAL (Re-added) -->" in line:
        end_idx = i - 1 # up to the closing tags

if start_idx != -1 and end_idx != -1:
    grid_lines = lines[start_idx:end_idx]
    del lines[start_idx:end_idx]
    
    insert_idx = -1
    for i, line in enumerate(lines):
        if "<!-- Tab 1: Planes y Servicios (Renamed to Servicio Integral Equino) -->" in line:
            insert_idx = i - 2
            break
            
    if insert_idx != -1:
        lines = lines[:insert_idx] + grid_lines + lines[insert_idx:]
        with open("index.html", "w") as f:
            f.writelines(lines)
        print("Fixed correctly.")
    else:
        print("Insert index not found")
else:
    print("Start or end not found")
