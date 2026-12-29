# BADBEAR.BOOKS: MP3 reales, automatizados y privados

## Qué está implementado

- `scripts/generate_audiobooks.py`: transforma el texto original, las ampliaciones editoriales y la versión conjunta de cada capítulo HTML en MP3.
- `.github/workflows/build-books-audio.yml`: ejecuta el generador al cambiar los libros y sube los MP3 a un bucket privado de Cloudflare R2, bajo el prefijo `books-audio/`.
- La síntesis actual utiliza el motor **espeak-ng** (voz española local, gratuita pero robótica). La salida es MP3 real, por lo que un reproductor HTML5 puede continuar en segundo plano en navegadores compatibles.
- No se altera el PDF ni el contenido de las páginas. El generador utiliza el HTML que ya produjeron `build_wajomeismo.py` y `build_masculino.py`.

## Qué falta para que se escuche en WAJOMEA.GROUP

El flujo de GitHub Actions **no puede subir audios** hasta que un administrador configure estos secretos en el repositorio:

- `R2_ACCESS_KEY_ID`
- `R2_SECRET_ACCESS_KEY`
- `R2_ENDPOINT` (por ejemplo `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`)
- `R2_BUCKET_NAME` (nombre del bucket privado autorizado para MP3)

Conceder únicamente escritura/lectura sobre el bucket seleccionado. **Nunca introducir secretos en archivos del repositorio ni en el chat.**

**Falta también una ruta de descarga autenticada**, capaz de verificar la credencial y transmitir desde R2 un MP3 sin hacer público el bucket; por ejemplo `GET /api/books/audio?book=...&chapter=...&scope=...` con controles de acceso reales implementados en un Worker. No basta con el hash de contraseña que actualmente comprueba `acceso.js` en el navegador. El gateway que atiende `/api/books/audio` debe comprobar la sesión en el servidor y autorizar la lectura del objeto `books-audio/<book>/<chapter>/<scope>.mp3`. Una ruta inexistente no puede reproducir MP3.

ATENCIÓN: las rutas `/badbear-books/*` tienen actualmente una exclusión del gateway. Se debe retirar una vez que se haya implementado un control real de acceso al contenido, porque la exclusión permite recibir los HTML originales desde GitHub Pages sin que el gateway los compruebe.

## Localmente

```bash
sudo apt-get install -y espeak-ng ffmpeg
python badbear-books/scripts/generate_audiobooks.py --output /tmp/badbear-books-mp3
```

Los MP3 se generan fuera del repositorio y no se publican automáticamente en una URL pública. El archivo `manifest.json` identifica qué MP3 corresponde a cada capítulo y modalidad.

## Limitaciones actuales

GitHub Actions (runner), síntesis local y R2 son piezas separadas. Subir MP3 a R2 **no** equivale a ofrecer una URL de audio que el navegador pueda leer. Para ello se necesita la ruta autenticada y, después, un reproductor `<audio>` conectado a esa ruta. No se declara el audiolibro operativo hasta verificar una reproducción móvil real con pantalla bloqueada.
