import os

from comandos import obtener_adaptadores, obtener_mascara, velocidad_media, obtener_saltos
from archivos import guardar_xml

def main():
    """Guarda los datos de un adaptador de red elegido por el usuario en un archivo XML."""

    # Obtener los adaptadores disponibles para que el usuario elija.
    disponibles = obtener_adaptadores()

    print("Se han encontrado los siguientes adaptadores:")
    for idx, a in enumerate(disponibles):
        print(f"  {idx}. {a['InterfaceDescription']}")

    # Preguntar al usuario que adaptador quiere seleccionar
    adaptador = None
    while adaptador is None:
        try:
            opcion = int(input("Selecciona un adaptador: "))
            if opcion < 0:
                raise IndexError
            adaptador = disponibles[opcion]
        except (ValueError, IndexError):
            print("Opcion invalida...")

    # Obtener los datos del adaptador
    print("Obteniendo datos...")
    datos = {}
    datos['idx'] = adaptador['InterfaceIndex']
    datos['nombre'] = adaptador['InterfaceDescription']
    datos['ip'] = adaptador["IPv4"]
    datos['mascara'] = obtener_mascara(adaptador["InterfaceIndex"])
    datos['puerta_enlace'] = adaptador["Gateway"]
    datos['dns_primario'] = adaptador["DNSServers"].split(", ")[0]
    datos['velocidad'] = velocidad_media(datos['dns_primario'])
    datos['saltos'] = obtener_saltos(datos['dns_primario'])

    # Guardar los datos en el XML
    print("Datos obtenidos.")
    ruta_xml = input("Indica donde quieres guardar los datos: ")
    guardar_xml(ruta_xml, datos)

    exit(0)

if __name__ == "__main__":
    main()