# MK Docente Studio

Programa gratuito para Windows con herramientas para el docente según la R.M. N.° 751-2026-MINEDU (año escolar 2027),
para Inicial, Primaria y Secundaria: **fichas de trayectoria** (Anexo N.° 3) e **informes pedagógicos** (Anexo N.° 1)
de todo el aula en minutos, **registro de notas** de 0 a 20 con **informe de progreso**, **incidencias** y **calendario 2027**.

## Descargar

> ⚠️ **MK Docente Studio es gratuito y está prohibida su venta.** Esta página es el único lugar oficial de descarga.
> Si alguien te lo vendió o te quiere cobrar por instalarlo, no lo compres y denúncialo: envía la captura del anuncio
> y los datos del vendedor por WhatsApp al **916 283 868**. Los vendedores serán denunciados ante Indecopi y reportados en las redes donde lo ofrezcan.

**[Descargar MK Docente Studio para Windows](https://github.com/muchikmedia-arch/mk-docente-studio/releases/latest/download/MK-Docente-Studio-Instalador.exe)** (unos 137 MB)

1. Abre el archivo descargado.
2. Como el instalador aún no tiene firma digital, Windows puede mostrar “Windows protegió su PC”:
   pulsa **Más información** y luego **Ejecutar de todas formas**.
3. Requiere Windows 10 u 11 de 64 bits.

El programa avisa cuando hay una versión nueva y se actualiza solo. Tus aulas no se pierden al actualizar.

📘 **[Guía rápida de uso (PDF)](https://github.com/muchikmedia-arch/mk-docente-studio/raw/main/docs/Guia-rapida-MK-Docente-Studio.pdf)**: cómo instalarlo y usar cada herramienta paso a paso.

## Qué hace

- Carga la lista de estudiantes desde texto pegado, Excel, Word, la nómina del SIAGIE (Excel o PDF) o un PDF.
- Una sola tabla para marcar a todo el aula, con **llenado rápido** (AD, A, B o C) y “poner a todos” por columna.
- Redacta los textos de cada ficha (fortalezas, debilidades, logros por área, barreras, apoyos y recomendaciones),
  con varias redacciones para que las fichas no salgan iguales.
- Vista previa editable: cualquier texto se cambia con un clic.
- Descarga en **PDF o Word**: todas las fichas en un archivo o una por estudiante en una carpeta.
- Datos opcionales que pide la norma y no tienen espacio en el Anexo 3: nivel de comprensión lectora,
  contacto de los padres y número de faltas y tardanzas.
- **Informe pedagógico (Anexo N.° 1)** para estudiantes con discapacidad o señales de alerta: marcas lo observado
  y el programa redacta descripciones, conclusiones y ajustes razonables.
- **Resumen del aula** con las alertas de todas las fichas, para planificar la primera semana de clases.
- **Pasar el aula al nuevo año** con los mismos estudiantes, y **archivo de traspaso** para entregar tus fichas
  e informes al docente que recibe a tus estudiantes.
- **Registro de notas**: notas de 0 a 20 desde el 2.° grado (niveles AD, A, B, C en Inicial y 1.er grado), promedio
  automático, conducta, asistencia, registro auxiliar y consolidado. **Informe de progreso** por periodo y final del año,
  con recomendaciones pedagógicas.
- **Incidencias y conducta** según los Lineamientos para la gestión de la disciplina escolar (D.S. N.° 021-2026-MINEDU):
  acta, comunicado a la familia y avisos cuando un estudiante acumula faltas.
- **Calendario 2027**: bimestres o trimestres, feriados nacionales y regionales, días lectivos y calendario cívico.
- Funciona **sin internet**. Los datos se guardan solo en la PC, en `Documentos\MK Docente Studio\Fichas de trayectoria`.
  Solo se conecta a internet para buscar actualizaciones.

Hecho por **Muchik Media | Apps** — Trujillo, Perú · www.muchikmedia.com

¿Una sugerencia, un error o una nueva función que te gustaría? Escríbenos a **muchikmedia@gmail.com**
o por WhatsApp al **916 283 868**.

## Novedades

**1.3.0**
- Pantalla de inicio con todas las herramientas y nueva barra de secciones dentro del aula.
- Registro de notas de 0 a 20 con informe de progreso, registro auxiliar y consolidado.
- Registro de incidencias con acta y comunicado a la familia.
- Calendario del año escolar 2027.

**1.2.0**
- Informe pedagógico (Anexo N.° 1) en Word o PDF, con el formato del anexo.
- Resumen del aula: estudiantes con atención prioritaria, logros por área, lectura, conducta, asistencia y barreras.
- Pasar el aula al nuevo año y archivo de traspaso para el docente que recibe a tus estudiantes.

**1.1.3**
- Aviso al abrir el programa: es gratuito, nadie está autorizado a venderlo y cómo denunciar a quien lo venda.

**1.1.2**
- Logo del Ministerio de Educación arriba de cada página, como en el formato oficial (opcional).
- La ficha sale casi igual al Anexo N.° 3: mismas letras, tamaños, celdas grises y columnas, en PDF y en Word.
- El nombre de la institución ya no se imprime en la ficha (el formato oficial no lo tiene).

**1.1.1**
- Botón «Colabora» con el QR de Yape para quien quiera invitar un café (voluntario).
- Botón «Sugerencias o errores» para escribir a Muchik Media por correo o WhatsApp.

**1.1.0**
- Nota de conducta de 0 a 20 en todos los niveles (num. 6.1.3). Con nota menor a 11 la descripción es obligatoria
  y se indica la matrícula condicional (num. 6.1.1 y 6.1.4).
- Nuevos datos opcionales: comprensión lectora, contacto de los padres y número de faltas y tardanzas.
- Revisión de “número de hermanos” y “lugar que ocupa”: avisa si el lugar es mayor que el número de hermanos.
- Botón para compartir el programa con colegas (WhatsApp, Facebook, Telegram, correo o copiar el mensaje).

**1.0.1**
- Corrección: el programa quedaba abierto en segundo plano después de guardar un PDF.

## Para desarrolladores

Compilar en Windows con Node.js 22:

```
npm install
npm start        (abre el programa para probar)
npm run dist     (crea el instalador en la carpeta dist)
```

Para publicar una versión: cambia `"version"` en `package.json`, actualiza `NOTAS.md` y sube los cambios a `main`.
GitHub Actions compila el instalador en Windows y lo publica en **Releases** junto con `latest.yml`, que el
programa usa para saber si hay una versión nueva.

| Archivo | Qué contiene |
|---|---|
| `src/renderer/js/curriculo.js` | Áreas por nivel y todo el banco de frases. |
| `src/renderer/js/generator.js` | Cómo se arman los textos de cada ficha a partir de lo marcado. |
| `src/renderer/js/importer.js` | Lectura de listas (detecta columnas, separa apellidos y nombres, sexo). |
| `src/renderer/js/ficha-html.js` | Diseño de la ficha para la vista previa y el PDF. |
| `src/main/docx-export.js` | Diseño de la ficha en Word. |
| `src/main/importers.js` | Lectura de Excel, Word y PDF. |
| `src/main/updater.js` | Actualizaciones desde GitHub Releases. |
| `src/renderer/js/app.js` | Pantallas del programa. |
| `src/renderer/img/yape-qr.png` | QR de Yape para la ventana “Colabora” (si no está, ese botón no aparece). |
