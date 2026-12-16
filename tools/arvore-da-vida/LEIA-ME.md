# Leitura visual da Árvore da Vida

Os dois museus usam a mesma leitura por Git blob SHA. Originais e cópias ficam intactos. Fotos sem referência permanecem sem identidade atribuída.

## Atualizar o índice

Em uma pasta de trabalho, coloque estes scripts, o arquivo de revisão e uma cópia do catálogo atual. Use Python com Pillow e NumPy. O OCR opcional usa Tesseract com idioma `eng`.

1. Rode `python collect.py` para baixar e conferir a assinatura dos arquivos originais. Confira se `missing.json` está vazio.
2. Rode `python profiles.py --draft`. Confira visualmente os pares e registre em `review.json` apenas correspondências sustentadas pela referência nomeada.
3. Rode `python batch_ocr.py` e depois `python profiles.py --ocr-cache` para gerar a leitura completa. Para gerar sem OCR, rode só `python profiles.py`.
4. Grave o resultado em `web3.1/ALBUM-CRYPY-ARVORE-DA-VIDA/reconhecimento-visual.json`. O site consome apenas esse JSON. Nenhuma foto é enviada a um serviço de reconhecimento.

O algoritmo não reconhece pessoas nem infere um personagem em qualquer pose. Ele extrai atributos dos pixels, pesquisa palavras visíveis e sugere pares para revisão. Nomes das referências oficiais e correspondências revisadas são exibidos como tal.
