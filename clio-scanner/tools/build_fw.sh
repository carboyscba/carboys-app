#!/usr/bin/env bash
# Compila el firmware para las tres placas y deja los .bin en firmware/bin.
# Uso: tools/build_fw.sh   (necesita arduino-cli con el core esp32 instalado)
set -euo pipefail
cd "$(dirname "$0")/.."
CLI=${ARDUINO_CLI:-arduino-cli}
SK=firmware/clio_scanner
OUT=$(mktemp -d)
python3 tools/build_web.py
build() {  # fqbn nombre [particiones]
  rm -f "$SK/partitions.csv"
  [ -n "${3:-}" ] && cp "$3" "$SK/partitions.csv"
  "$CLI" compile --fqbn "$1" ${4:-} --output-dir "$OUT/$2" "$SK"
  rm -f "$SK/partitions.csv"
  cp "$OUT/$2/clio_scanner.ino.merged.bin" "firmware/bin/fenixobd_$2_merged.bin"
  cp "$OUT/$2/clio_scanner.ino.bin" "firmware/bin/fenixobd_$2_app.bin"
}
build esp32:esp32:XIAO_ESP32S3 xiao firmware/particiones_xiao.csv "--build-property upload.maximum_size=2097152"
build esp32:esp32:esp32s3 esp32s3
build esp32:esp32:esp32 esp32
ls -la firmware/bin
