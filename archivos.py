from datetime import datetime
import os
import xml.etree.ElementTree as ET

def guardar_xml(ruta_archivo, datos):
    """
    Función para guardar los datos de un adaptador en un archivo XML.
    """
    
    # Convertir la ruta en ruta absoluta
    ruta_archivo = os.path.abspath(ruta_archivo)

    # Definir la estructura del XML
    raiz = ET.Element("datos")

    ET.SubElement(raiz, "autor").text = "Unai Romero Espinosa"
    ET.SubElement(raiz, "generado").text = f"S2617-1 {datetime.today().strftime('%Y-%m-%d')}"

    adaptador = ET.SubElement(raiz, "adaptador", index=str(datos['idx']), nombre=str(datos['nombre']))
    ET.SubElement(adaptador, "ip").text = str(datos['ip'])
    ET.SubElement(adaptador, "mascara").text = str(datos['mascara'])
    ET.SubElement(adaptador, "puerta_enlace").text = str(datos['puerta_enlace'])
    ET.SubElement(adaptador, "dns_primario").text = str(datos['dns_primario'])
    ET.SubElement(adaptador, "velocidad_respuesta").text = str(datos['velocidad'])

    saltos = ET.SubElement(adaptador, "saltos", total=str(len(datos['saltos'])))
    for num, ip in datos['saltos']:
        ET.SubElement(saltos, "salto", numero=str(num), ip=ip or "")

    arbol = ET.ElementTree(raiz)
    ET.indent(arbol)
    arbol.write(ruta_archivo, encoding="utf-8", xml_declaration=True)