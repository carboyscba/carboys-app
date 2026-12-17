#!/usr/bin/env bash
# Saca los archivos para mandar a fabricar la placa (Gerber + taladros) y el zip.
# Uso: ./fabricar.sh   (necesita kicad-cli 7)
set -euo pipefail
cd "$(dirname "$0")"
rm -rf fabricacion/gerbers fabricacion/*.zip
mkdir -p fabricacion/gerbers
kicad-cli pcb export gerbers --layers F.Cu,B.Cu,F.SilkS,B.SilkS,F.Mask,B.Mask,Edge.Cuts --subtract-soldermask -o fabricacion/gerbers/ fenixobd.kicad_pcb
kicad-cli pcb export drill --format excellon --excellon-separate-th -o fabricacion/gerbers/ fenixobd.kicad_pcb
(cd fabricacion/gerbers && zip -q -j ../fenixobd_v2_gerbers.zip ./*)
ls -la fabricacion
