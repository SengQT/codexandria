#!/usr/bin/env bash

count_files() {
  local folder="$1"
  if [[ ! -d "$folder" ]]; then
    echo "Not a folder: $folder" >&2
    return 1
  fi
  find "$folder" -type f -exec printf '.' \; | wc -c
}
