# -*- coding: utf-8 -*-
"""
Enxame Bee — mascote de desktop com abelhas que seguem o mouse.

O que faz:
  * Mostra a arte da colmeia (comeia.jpg) como painel arrastável no canto da tela.
  * Abelhas neon voam por cima das janelas (janelas transparentes sem moldura).
  * Modo SEGUIR: abelhas-guia perseguem o ponteiro e pairam ao redor; as demais
    orbitam a colmeia.
  * Modo AUTONOMO: as abelhas vagam pela tela, pousam na colmeia e inspecionam
    o cursor sozinhas.
  * Clique automático: DESLIGADO por segurança; só age quando o usuário aperta C.

Teclas:
  F1  alternar modo SEGUIR x AUTONOMO
  F2  forcar modo AUTONOMO
  C   ligar/desligar cliques automaticos
  H   mostrar/ocultar o painel da colmeia
  Esc sair
"""

import os
import sys
import math
import random

from PyQt5.QtCore import Qt, QTimer, QPointF, QRectF, QRect
from PyQt5.QtGui import (QColor, QPainter, QBrush, QRadialGradient,
                         QLinearGradient, QPixmap, QPen, QPainterPath,
                         QGuiApplication, QCursor)
from PyQt5.QtWidgets import (QApplication, QWidget, QLabel, QFrame,
                             QVBoxLayout)

# ==================== CONFIGURACAO EDITAVEL ====================
NUM_ABELHAS = 10
CAMINHO_IMAGEM = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                              "comeia.jpg")
SEGUIR_CURSOR_INICIO = True       # True = começa seguindo o mouse
CLICAR_AUTOMATICO_INICIO = False  # segurança: nunca liga sozinho
VELOCIDADE_MAX = 3.0
TAM_ABELHA = 72

CORES = [
    "#39ff88",  # verde neon
    "#c86bff",  # roxo
    "#ffcf3d",  # dourado
    "#4fc3ff",  # azul
    "#ff5a5a",  # vermelho
    "#d9e2ec",  # prata
    "#ff9a3d",  # laranja
    "#6ff7ff",  # ciano
    "#ffe94f",  # amarelo
    "#ff6fd8",  # magenta
]
# ==============================================================


class Ripple(QWidget):
    """Arco visual que marca onde uma abelha pousou/clicou."""

    def __init__(self, ponto):
        super().__init__()
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint |
                            Qt.Tool)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.resize(84, 84)
        self.move(int(ponto.x() - 42), int(ponto.y() - 42))
        self.t = 0
        self.show()

    def atualiza(self):
        self.t += 1
        self.update()
        return self.t <= 20

    def paintEvent(self, _evento):
        p = QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        raio = 8 + self.t * 3.4
        alpha = max(0, 220 - self.t * 11)
        p.setPen(QPen(QColor(120, 255, 170, alpha), 3))
        p.setBrush(Qt.NoBrush)
        p.drawEllipse(QRectF(42 - raio / 2, 42 - raio / 2, raio, raio))
        p.end()


class Abelha(QWidget):
    """Uma abelha desenhada em codigo, com física simples e máquina de estados."""

    def __init__(self, indice, cor, pos_ninho):
        super().__init__()
        self.indice = indice
        self.cor = cor
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint |
                            Qt.Tool)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setAttribute(Qt.WA_NoSystemBackground, True)
        self.setFixedSize(TAM_ABELHA, TAM_ABELHA)

        self.pos = QPointF(pos_ninho.x() + random.uniform(-140, 140),
                           pos_ninho.y() + random.uniform(-90, 90))
        self.vel = QPointF(0, 0)
        self.alvo = QPointF(self.pos)
        self.estado = "voando"
        self.angulo = random.uniform(0, 6.28)
        self.fase = random.uniform(0, 6.28)
        self.dwell = 0
        self.clicou = False
        self.tempo_voo = 0
        self.tempo_ninho = 0
        self._mover_janela()
        self.show()

    # ---------- física ----------

    def dist(self, ponto):
        return math.hypot(ponto.x() - self.pos.x(), ponto.y() - self.pos.y())

    def voar(self, alvo, maxv):
        dx = alvo.x() - self.pos.x()
        dy = alvo.y() - self.pos.y()
        d = math.hypot(dx, dy)
        if d < 2.0:
            self.vel.setX(self.vel.x() * 0.85)
            self.vel.setY(self.vel.y() * 0.85)
            return
        des = QPointF(dx / d * maxv, dy / d * maxv)
        self.vel = QPointF(self.vel.x() + (des.x() - self.vel.x()) * 0.12,
                            self.vel.y() + (des.y() - self.vel.y()) * 0.12)
        sp = math.hypot(self.vel.x(), self.vel.y())
        if sp > maxv:
            self.vel = QPointF(self.vel.x() * maxv / sp,
                               self.vel.y() * maxv / sp)
        self.pos = QPointF(self.pos.x() + self.vel.x(),
                           self.pos.y() + self.vel.y())

    def escolher_alvo(self, geo):
        x = random.uniform(geo.left() + 70, geo.right() - 70)
        y = random.uniform(geo.top() + 70, geo.bottom() - 70)
        self.alvo = QPointF(x, y)

    # ---------- estados ----------

    def atualiza(self, g):
        self.g = g
        cursor = g["cursor"]
        ninho = g["ninho"]
        geo = g["geo"]

        if g["modo_seguir"]:
            self._modo_seguir(cursor, ninho)
        else:
            self._modo_auto(g, cursor, ninho, geo)

        # não sair da tela
        m = 46
        if self.pos.x() < m:
            self.pos.setX(m)
            self.vel.setX(abs(self.vel.x()) * 0.6)
        if self.pos.x() > geo.right() - m:
            self.pos.setX(geo.right() - m)
            self.vel.setX(-abs(self.vel.x()) * 0.6)
        if self.pos.y() < m:
            self.pos.setY(m)
            self.vel.setY(abs(self.vel.y()) * 0.6)
        if self.pos.y() > geo.bottom() - m:
            self.pos.setY(geo.bottom() - m)
            self.vel.setY(-abs(self.vel.y()) * 0.6)

        # bater de asas mais rápido quando em movimento
        self.fase += 0.30 if math.hypot(self.vel.x(), self.vel.y()) > 0.4 else 0.08
        self._mover_janela()
        self.update()

    def _modo_seguir(self, cursor, ninho):
        if self.indice < 2:
            # abelhas-guia: perseguem o mouse e pairam em volta
            if self.dist(cursor) < 48:
                self.estado = "pairando"
                self.angulo += 0.04
                alvo = QPointF(cursor.x() + math.cos(self.angulo) * 30,
                               cursor.y() + math.sin(self.angulo) * 18)
                self.voar(alvo, 2.3)
            else:
                self.estado = "seguindo"
                self.voar(cursor, VELOCIDADE_MAX)
        else:
            # demais: orbitam a colmeia
            self.estado = "ninho"
            self.angulo += 0.022
            r = 26 + (self.indice - 2) * 8
            alvo = QPointF(ninho.x() + math.cos(self.angulo) * r,
                           ninho.y() - 26 + math.sin(self.angulo) * r * 0.45)
            self.voar(alvo, 1.4)

    def _modo_auto(self, g, cursor, ninho, geo):
        if self.estado == "inspecionando":
            if self.dist(cursor) < 16:
                self.dwell += 1
                if not self.clicou:
                    self.clicou = True
                    g["clicar"](self.pos)
                if self.dwell >= 55:
                    self.estado = "voando"
                    self.dwell = 0
                    self.clicou = False
                    self.escolher_alvo(geo)
            else:
                self.voar(cursor, 2.8)
            return

        if self.estado == "ninho":
            self.tempo_ninho -= 1
            self.angulo += 0.03
            alvo = QPointF(ninho.x() + math.cos(self.angulo) * 22,
                           ninho.y() - 20 + math.sin(self.angulo) * 11)
            self.voar(alvo, 1.3)
            if self.tempo_ninho <= 0:
                self.estado = "voando"
                self.escolher_alvo(geo)
            return

        # voando livremente
        self.tempo_voo += 1
        if self.dist(self.alvo) < 14 or self.tempo_voo > 340:
            r = random.random()
            self.tempo_voo = 0
            if r < 0.10:
                self.estado = "inspecionando"
                self.dwell = 0
                self.clicou = False
            elif r < 0.22:
                self.estado = "ninho"
                self.tempo_ninho = random.randint(50, 150)
            else:
                self.escolher_alvo(geo)
        self.voar(self.alvo, random.uniform(1.8, 2.6))

    # ---------- desenho ----------

    def _mover_janela(self):
        self.move(int(self.pos.x() - TAM_ABELHA / 2),
                  int(self.pos.y() - TAM_ABELHA / 2))

    def paintEvent(self, _evento):
        p = QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        cx, cy = self.width() / 2, self.height() / 2 + 2

        # brilho neon
        brilho = QRadialGradient(cx, cy, 30)
        c = QColor(self.cor)
        c.setAlpha(70)
        brilho.setColorAt(0, c)
        c2 = QColor(self.cor)
        c2.setAlpha(0)
        brilho.setColorAt(1, c2)
        p.setBrush(QBrush(brilho))
        p.setPen(Qt.NoPen)
        p.drawEllipse(QRectF(cx - 30, cy - 30, 60, 60))

        p.save()
        p.translate(cx, cy)
        if self.vel.x() < -0.2:
            p.scale(-1, 1)  # vira para a esquerda ao voar nessa direção

        # asas
        flap = math.sin(self.fase) * 0.55
        asa = QColor(195, 238, 255, 115)
        p.save()
        p.rotate(-22 - flap * 32)
        p.setBrush(QBrush(asa))
        p.setPen(Qt.NoPen)
        p.drawEllipse(QRectF(-4, -25, 22, 11))
        p.restore()
        p.save()
        p.rotate(22 - flap * 32)
        p.setBrush(QBrush(asa))
        p.setPen(Qt.NoPen)
        p.drawEllipse(QRectF(-18, -25, 22, 11))
        p.restore()

        # corpo
        corpo = QPainterPath()
        corpo.addEllipse(QRectF(-17, -8, 33, 16))
        grad = QLinearGradient(-17, 0, 16, 0)
        base = QColor(self.cor)
        grad.setColorAt(0, base.darker(165))
        grad.setColorAt(1, base.lighter(125))
        p.setBrush(QBrush(grad))
        p.setPen(QPen(QColor(0, 0, 0, 130), 1))
        p.drawPath(corpo)

        # listras, presas ao corpo
        p.save()
        p.setClipPath(corpo)
        p.setBrush(QBrush(QColor(18, 18, 26, 185)))
        p.setPen(Qt.NoPen)
        p.drawRect(QRectF(-8, -10, 6, 20))
        p.drawRect(QRectF(2, -10, 6, 20))
        p.restore()

        # cabeça
        p.setBrush(QBrush(base.darker(125)))
        p.setPen(QPen(QColor(0, 0, 0, 130), 1))
        p.drawEllipse(QRectF(12, -8, 13, 13))

        # olho
        p.setBrush(QBrush(QColor(255, 255, 255, 235)))
        p.setPen(Qt.NoPen)
        p.drawEllipse(QRectF(20, -4.5, 3.6, 3.6))

        # antenas
        p.setPen(QPen(QColor(20, 20, 28, 200), 1.6))
        p.drawLine(18, -8, 24, -16)
        p.drawLine(22, -8, 30, -14)
        p.setBrush(QBrush(base))
        p.drawEllipse(QRectF(22.5, -18, 3.2, 3.2))
        p.drawEllipse(QRectF(28.5, -16, 3.2, 3.2))

        p.restore()
        p.end()


class Ninho(QFrame):
    """Painel da colmeia com a arte enviada; arrastável; duplo clique alterna modo."""

    def __init__(self, app, caminho_imagem):
        super().__init__()
        self.app = app
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint |
                            Qt.Tool)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setObjectName("ninho")
        self.setStyleSheet(
            "QFrame#ninho{background-color: rgba(8,15,11,185);"
            "border-radius: 14px;}")

        lay = QVBoxLayout(self)
        lay.setContentsMargins(8, 8, 8, 8)
        lay.setSpacing(4)

        self.status = QLabel("…")
        self.status.setStyleSheet("color:#9dffc4; font-size:11px; padding:2px 6px;")
        self.status.setWordWrap(True)

        self.imagem = QLabel()
        pix = QPixmap(caminho_imagem)
        if not pix.isNull():
            pix = pix.scaledToWidth(420, Qt.SmoothTransformation)
            self.imagem.setPixmap(pix)
        else:
            self.imagem.setText("(arquivo comeia.jpg não encontrado na pasta)")
            self.imagem.setStyleSheet("color:#ffffff; padding:10px;")

        lay.addWidget(self.status)
        lay.addWidget(self.imagem)
        self._arrasto = None

    def mousePressEvent(self, evento):
        if evento.button() == Qt.LeftButton:
            self._arrasto = evento.globalPos() - self.frameGeometry().topLeft()

    def mouseMoveEvent(self, evento):
        if self._arrasto is not None and evento.buttons() & Qt.LeftButton:
            self.move(evento.globalPos() - self._arrasto)

    def mouseReleaseEvent(self, _evento):
        self._arrasto = None

    def mouseDoubleClickEvent(self, _evento):
        self.app.alternar_seguir()


class Enxame(QApplication):
    def __init__(self, argv):
        super().__init__(argv)
        self.setQuitOnLastWindowClosed(False)

        self.estado = {
            "modo_seguir": SEGUIR_CURSOR_INICIO,
            "cliques": CLICAR_AUTOMATICO_INICIO,
            "cursor": QPointF(200, 200),
            "ninho": QPointF(400, 400),
            "geo": self._geometria_tela(),
            "clicar": self._clicar,
        }

        self.ninho = Ninho(self, CAMINHO_IMAGEM)
        self.ninho.show()
        g = self.estado["geo"]
        self.ninho.move(g.right() - self.ninho.width() - 24,
                        g.bottom() - self.ninho.height() - 24)
        self.estado["ninho"] = QPointF(self.ninho.frameGeometry().center())

        self.abelhas = []
        for i in range(NUM_ABELHAS):
            b = Abelha(i, CORES[i % len(CORES)], self.estado["ninho"])
            self.abelhas.append(b)

        self.ondas = []
        self.timer = QTimer(self)
        self.timer.timeout.connect(self.tick)
        self.timer.start(33)

        self._teclado_global()
        self.atualizar_status()

        # teste automatizado headless: ENXAME_SMOKE=1 python enxame_pet.py
        if os.environ.get("ENXAME_SMOKE"):
            QTimer.singleShot(2000, self.quit)

    # ---------- utilidades ----------

    def _geometria_tela(self):
        geo = QRect()
        for tela in QGuiApplication.screens():
            geo = geo.united(tela.geometry())
        if geo.width() <= 0:
            geo = QRect(0, 0, 1366, 768)
        return geo

    def _teclado_global(self):
        try:
            from pynput.keyboard import Listener, Key
        except Exception:
            self.ninho.status.setText("Teclas globais indisponíveis: instale pynput")
            return

        def ao_pressionar(key):
            try:
                if key == Key.f1:
                    self.alternar_seguir()
                elif key == Key.f2:
                    self.estado["modo_seguir"] = False
                    self.atualizar_status()
                elif getattr(key, "char", None) in ("c", "C"):
                    self.alternar_cliques()
                elif getattr(key, "char", None) in ("h", "H"):
                    self.ninho.setVisible(not self.ninho.isVisible())
                elif key == Key.esc:
                    self.quit()
            except Exception:
                pass

        Listener(on_press=ao_pressionar, daemon=True).start()

    # ---------- ações ----------

    def alternar_seguir(self):
        self.estado["modo_seguir"] = not self.estado["modo_seguir"]
        self.atualizar_status()

    def alternar_cliques(self):
        self.estado["cliques"] = not self.estado["cliques"]
        self.atualizar_status()

    def atualizar_status(self):
        modo = "SEGUINDO O MOUSE" if self.estado["modo_seguir"] else "AUTÔNOMO"
        cliq = "LIGADOS" if self.estado["cliques"] else "desligados"
        self.ninho.status.setText(
            f"🐝 {modo} · cliques {cliq}   |   F1 seguir · F2 autônomo · "
            f"C cliques · H ninho · Esc sair")

    def _clicar(self, ponto):
        self.ondas.append(Ripple(ponto))
        if not self.estado["cliques"]:
            return
        try:
            from pynput.mouse import Controller, Button
            Controller().click(Button.left, 1)
        except Exception as erro:
            print("Clique não executado:", erro)

    def tick(self):
        self.estado["cursor"] = QPointF(QCursor.pos())
        self.estado["ninho"] = QPointF(self.ninho.frameGeometry().center())
        for abelha in self.abelhas:
            abelha.atualiza(self.estado)
        vivas = []
        for onda in self.ondas:
            if onda.atualiza():
                vivas.append(onda)
            else:
                onda.close()
        self.ondas = vivas


if __name__ == "__main__":
    app = Enxame(sys.argv)
    sys.exit(app.exec_())
