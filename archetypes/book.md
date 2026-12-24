---
format: "book"
title: "{{ replace .Name "-" " " | title }}"
author: ""
year:
progress: ""      # optional, e.g. "ch. 8 of 12" — shown next to the date
date: {{ .Date }}
draft: true
---
