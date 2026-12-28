#!/bin/sh
# Copia o site (repositório evolution-america-site) para a pasta site/ desta API.
# Assim o link curto do Railway serve o site e a API juntos. Rode depois de cada mudança no site.
set -e
ORIGEM="${1:-../evolution-america-site}"
rm -rf site && mkdir site
(cd "$ORIGEM" && tar --exclude=.git --exclude=LEIAME.md -cf - .) | (cd site && tar -xf -)
echo "site copiado de $ORIGEM"
