#!/usr/bin/env bash
# 21 期双闸门批量校验
#   用词层：qc_all.py（ai_smell / style_score / structure / term_consistency）
#   话语层：ai_voice.py（13 项，含隐形命令句、不是…是）
#
# 时长档：L02 是「符号总灌讲」（阴阳·五行·干支·十二长生一次灌完），
#         源含四、五两章 + 十二长生，故按 12 分钟档；其余按期按 10 分钟档。
#
# 用法：
#   bash qc_batch.sh              # 全量
#   bash qc_batch.sh L02 L07      # 只跑指定期
set -u
cd "$(dirname "$0")"
PY="${PY:-/home/qingyuan/.workbuddy/binaries/python/versions/3.13.12/bin/python3}"
SK="$HOME/.dsh/skills/shushu-lecture"

minutes_for() {          # $1 = 文件名
  case "$1" in
    L02_*) echo 12 ;;
    *)     echo 10 ;;
  esac
}

if [ "$#" -gt 0 ]; then
  files=()
  for n in "$@"; do files+=("${n}"*_文稿.txt); done
else
  files=(L*_文稿.txt)
fi

qp=0; ap=0; total=0; failed=""
for f in "${files[@]}"; do
  [ -f "$f" ] || continue
  total=$((total+1))
  m=$(minutes_for "$f")
  o1="$($PY "$SK/scripts/qc_all.py" "$f" --minutes "$m" --mode jifa 2>&1)"
  if echo "$o1" | grep -q "全部通过"; then q1=OK; qp=$((qp+1)); else q1=FAIL; failed="$failed $f"; fi
  o2="$($PY "$SK/scripts/ai_voice.py" "$f" 2>&1)"
  if [ "$(echo "$o2" | grep -c '^✗')" = "0" ]; then q2=OK; ap=$((ap+1)); else q2=FAIL; fi
  printf '%-6s %-4s %-4s %s\n' "$([ "$q1" = OK ] && [ "$q2" = OK ] && echo PASS || echo ⚠)" "$q1" "$q2" "$f"
done
echo "--------------------------------------------------"
echo "共 $total 期；用词层 $qp/$total，话语层 $ap/$total"
[ -n "$failed" ] && echo "用词层未过：$failed"
exit 0
