#!/bin/bash
# 여러 모습을 한꺼번에 찍는다: 줄마다 "이름|상태|자리들"
cd "$(dirname "$0")/.."; i=$1; while IFS='|' read -r n s v; do [ -n "$n" ] && (N=$n C=${C:-6} S="$s" node tools/look.mjs $i $v 2>&1 | sed "s/^/$n: /") & done; wait
