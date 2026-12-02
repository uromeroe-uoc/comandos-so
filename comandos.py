import subprocess
import csv
import re

def obtener_adaptadores():
    """
    Funcion para obtener la configuración de red d e todos los adaptadores del dispositivo.
    """

    comando = (
        "Get-NetIPConfiguration -Detailed | Select-Object InterfaceIndex, InterfaceAlias, InterfaceDescription,"
        "@{n='MAC';e={$_.NetAdapter.LinkLayerAddress}},"
        "@{n='IPv4';e={$_.IPv4Address.IPAddress}},"
        "@{n='Gateway';e={$_.IPv4DefaultGateway.NextHop}},"
        "@{n='DNSServers';e={$_.DNSServer.ServerAddresses -join ', '}} | "
        "ConvertTo-Csv -NoTypeInformation"
    )
    res = subprocess.run(["powershell", "-Command", comando], capture_output=True, text=True)

    filas = csv.DictReader(res.stdout.splitlines())
    return list(filas)

def obtener_mascara(InterfaceIndex):
    """
    Funcion para obtener la mascara de subred de un adaptador de red.
    """

    comando = f'(Get-CimInstance Win32_NetworkAdapterConfiguration -Filter "InterfaceIndex={InterfaceIndex}").IPSubnet[0]'
    res = subprocess.run(["powershell", "-Command", comando], capture_output=True, text=True)

    mascara = res.stdout.strip()
    if res.returncode != 0 or not mascara:
        return None

    return mascara

def velocidad_media(ip_dns):
    """
    Funcion para obtener la velocidad media de respuesta de un servidor DNS.
    """

    res = subprocess.run(["ping", ip_dns], capture_output=True, text=True)

    lineas = res.stdout.strip().splitlines()
    captura = lineas[-1]

    m = re.search(r"(?:Average|Media) = (\d+)ms", captura)
    promedio = int(m.group(1)) if m else None

    return promedio

def obtener_saltos(ip_dns):
    """
    Funcion para obtener los saltos para llegar a una ip, junto con el numero de salto y la IP por la que pasa cada salto.
    """

    res = subprocess.run(["tracert", "-d", ip_dns], capture_output=True, text=True)

    saltos = []
    for l in res.stdout.strip().splitlines():
        m = re.match(r"^\s*(\d+)\s", l)
        if not m:
            continue

        ip_m = re.search(r"(\d{1,3}(?:\.\d{1,3}){3})\s*$", l)
        salto = int(m.group(1))
        ip = ip_m.group(1) if ip_m else None
        saltos.append([salto, ip])

    return saltos