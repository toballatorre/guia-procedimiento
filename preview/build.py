css=''.join(open(f'../src/styles/{n}.css').read() for n in ['tokens','base','components'])
extra='''
:root{color-scheme:light}
.intro{padding-block-end:0}
.screens{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22.5rem),1fr));gap:var(--space-6);align-items:start}
.screen__name{margin:0 0 var(--space-2);font-size:var(--font-size-label);font-weight:var(--font-weight-bold);color:var(--color-on-surface-variant)}
.phone{max-width:22.5rem;background:var(--color-background);border:0.0625rem solid var(--color-outline);border-radius:var(--radius-large);overflow:hidden}
.phone__body{padding:var(--space-5) var(--space-4)}
.nurse,.tokens{margin-block-start:var(--space-8)}
.scroll{overflow-x:auto}
.swatches{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:var(--space-3)}
.swatches li{padding:var(--space-4);border-radius:var(--radius-medium);font-size:var(--font-size-label);min-height:6rem}
'''
body=open('body.html').read()
html=f'''<!DOCTYPE html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Estilos de la guía del paciente</title>
<meta name="claude:search" content="Vista previa de estilos de una guía para preparar una cirugía ambulatoria, inspirada en Material 3. Muestra en marcos de celular el ingreso de código, el siguiente paso, el plan por día y el aviso de cambio de fecha, además del panel de enfermería y una paleta con su contraste. Es una guía de estilo con datos de ejemplo ficticios.">
<style>{css}{extra}</style>
</head>
<body>
<a class="skip-link" href="#t-inicio">Saltar al contenido</a>
{body}
</body>
</html>'''
open('estilos.html','w').write(html)
