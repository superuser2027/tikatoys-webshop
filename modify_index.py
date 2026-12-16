import io

def edit(path, old, new):
    s = io.open(path, encoding='utf-8-sig').read()
    if old not in s:
        raise Exception('old not found in ' + path)
    s = s.replace(old, new, 1)
    io.open(path, 'w', encoding='utf-8').write(s)
    print('ok ' + path)

edit('index.html',
'''    <input type="text" id="cust-addr" placeholder="Straat + huisnr, Postcode Plaats" style="width:100%;padding:0.6rem;margin-bottom:0.8rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">''',
'''    <input type="text" id="cust-addr" placeholder="Straat + huisnr" style="width:100%;padding:0.6rem;margin-bottom:0.5rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <input type="text" id="cust-postcode" placeholder="Postcode" style="width:100%;padding:0.6rem;margin-bottom:0.5rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <input type="text" id="cust-city" placeholder="Woonplaats" style="width:100%;padding:0.6rem;margin-bottom:0.5rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">
    <input type="text" id="cust-phone" placeholder="Telefoonnummer" style="width:100%;padding:0.6rem;margin-bottom:0.8rem;border:1px solid #334155;background:#0f172a;color:white;border-radius:6px;">''')
