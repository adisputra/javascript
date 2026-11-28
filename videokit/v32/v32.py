"""Video 32 · 介護の基本⑤: 援助関係 (ラポール・バイステックの7原則・自己覚知).
Waktu adegan diambil otomatis dari vo.json lewat at('kata'), jadi suara baru (tts → align → splice)
cukup dirender ulang tanpa mengubah angka di file ini."""
import math
import sys
from common2 import *
sys.path.insert(0, '/home/claude/videokit')
from parts import *  # noqa
from cta import cta_scene  # noqa
from std import head, chip, idn, ingat, kuis  # noqa
from icons3 import magnifier  # noqa


def at(word, n=1, end=False):
    """Waktu video (detik) kata ke-n yang diawali `word` (tanpa tanda baca) di vo.json."""
    k = 0
    for w, s, e in WORDS:
        if w.strip('.,?:!"“”').lower() == word.lower():
            k += 1
            if k == n:
                return e if end else s
    raise KeyError('%s #%d tidak ada di vo.json' % (word, n))


STARS = 2
QUIZ_IN = at('Sekarang') - 0.1
CTA_IN = at('Simpan') - 0.2
DUR = int(math.ceil(WORDS[-1][2] + 2.2))
FRAMES = DUR * FPS

T_HARI, T_UNTUK, T_EMPAT, T_LALU = at('Hari'), at('Untuk'), at('Empat'), at('Lalu', 2)
T_INGAT = at('Ingat', 2)
PURP = PURPLE


def intro(frame, t):
    intro_card(frame, t, '介護の基本⑤', 'Hubungan perawat & pengguna', '32', STARS, sub_font=F_BLACK, sub_size=40, title_size=110)


@lru_cache(None)
def pair(heart_on):
    """perawat (teal) + lansia (abu), opsional hati di tengah."""
    w, h = 640, 300
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    a = person(TEAL, helper=True)
    a = a.resize((int(a.width * 0.6), int(a.height * 0.6)), Image.LANCZOS)
    b = person((150, 146, 140), elder=True)
    b = b.resize((int(b.width * 0.6), int(b.height * 0.6)), Image.LANCZOS)
    im.paste(a, (120 - a.width // 2, h - a.height), a)
    im.paste(b, (520 - b.width // 2, h - b.height), b)
    if heart_on:
        hh = heart(CORAL, 110)
        im.paste(hh, (w // 2 - hh.width // 2, 70), hh)
    return im


def rows(frame, t, items, y0, step, out, col, start=1):
    for i, (jp, ii, ti) in enumerate(items):
        y = y0 + i * step
        show(frame, circle(60, col), CX - 420, y, t, ti, out, 'pop')
        show(frame, txt(str(start + i), F_BLACK, 32, WHITE), CX - 420, y - 2, t, ti, out, 'pop')
        a = txt(jp, CJK_BLACK, 40, INK)
        show(frame, a, CX - 370 + a.width / 2, y - 12, t, ti + 0.05, out, 'left')
        b = idn(ii, col, 26)
        show(frame, b, CX - 370 + b.width / 2, y + 40, t, ti + 0.2, out, 'left')


# 1 · hook: ikut menangis = empati?
def s1(frame, t):
    if not (1.2 <= t < T_HARI):
        return
    out = T_HARI - 0.2
    show(frame, pair(False), CX, 620, t, 1.27, out, 'pop', bob=3)
    show(frame, txt('一緒に泣く', CJK_BLACK, 104, CORAL), CX, 900, t, at('menangis', 2), out, 'stamp')
    show(frame, idn('ikut menangis bersama lansia', INK, 36), CX, 1010, t, at('menangis', 2) + 0.3, out, 'up', dist=16)
    show(frame, chip('＝ 共感？', TEAL, size=56), CX, 1140, t, at('empati'), out, 'pop')
    show(frame, exam_pill(STARS, 'Hati-hati: jebakan ujian!'), CX, 1290, t, at('Hati-hati'), out, 'up')


# 2 · 援助関係 + ラポール
def s2(frame, t):
    if not (T_HARI <= t < T_UNTUK):
        return
    out = T_UNTUK - 0.2
    head(frame, t, 0, '援助関係', TEAL, 0, at('enjo'), out, 84)
    show(frame, idn('hubungan perawat & pengguna layanan', TEAL, 32), CX, 575, t, at('hubungan'), out, 'up', dist=14)
    show(frame, pair(t >= at('rapooru')), CX, 820, t, at('hubungan') + 0.2, out, 'pop')
    show(frame, chip('ラポール ＝ 信頼関係', TEAL, size=46), CX, 1070, t, at('rapooru'), out, 'pop')
    show(frame, idn('rasa saling percaya', TEAL, 32), CX, 1160, t, at('rasa') + 0.1, out, 'up', dist=14)
    show(frame, chip_img('tanpa rasa percaya, bantuan sulit diterima', F_BLACK, 30, RED, WHITE, 66, 26), CX, 1290, t, at('Tanpa'), out, 'pop')


# 3a · 7原則 ①–③ + jebakan "ikut menangis"
def s3a(frame, t):
    if not (T_UNTUK <= t < T_EMPAT):
        return
    out = T_EMPAT - 0.2
    col = CORAL
    head(frame, t, 0, 'バイステックの7原則', col, 0, at('Baisutekku'), out, 66)
    show(frame, exam_pill(STARS), CX, 575, t, at('Sering'), at('Satu') - 0.1, 'up')
    rows(frame, t, (('個別化', 'setiap orang unik', at('Satu')),
                    ('意図的な感情表出', 'beri ruang mengungkapkan perasaan', at('Dua')),
                    ('統制された情緒的関与', 'kendalikan emosimu sendiri', at('Tiga'))), 660, 150, out, col)
    tj = at('Jadi', 2)
    c1 = chip('一緒に泣く', RED, size=40)
    show(frame, c1, CX - 190, 1130, t, tj, out, 'pop')
    show(frame, cross(RED, 70), CX - 190 + c1.width / 2 + 45, 1130, t, tj + 0.15, out, 'pop')
    show(frame, idn('terbawa emosi', RED, 28), CX - 190, 1205, t, tj + 0.2, out, 'up', dist=12)
    te = at('Empati', 3)
    c2 = chip('共感', GREEN, size=40)
    show(frame, c2, CX + 210, 1130, t, te, out, 'pop')
    show(frame, check(GREEN, 70), CX + 210 + c2.width / 2 + 45, 1130, t, te + 0.15, out, 'pop')
    show(frame, idn('pahami, tetap tenang', GREEN, 28), CX + 210, 1205, t, te + 0.2, out, 'up', dist=12)
    show(frame, chip_img('yang dikendalikan: emosi perawat, bukan pengguna', F_BLACK, 30, INK, WHITE, 66, 26), CX, 1320, t, at('Ingat', 1), out, 'pop')


# 3b · 7原則 ④–⑦
def s3b(frame, t):
    if not (T_EMPAT <= t < T_LALU):
        return
    out = T_LALU - 0.2
    col = TEAL
    head(frame, t, 0, 'バイステックの7原則', col, 0, T_EMPAT, out, 66)
    rows(frame, t, (('受容', 'terima apa adanya', at('Empat')),
                    ('非審判的態度', 'jangan menghakimi', at('Lima')),
                    ('自己決定', 'pengguna yang memutuskan', at('Enam')),
                    ('秘密保持', 'jaga rahasia pribadi', at('Tujuh', 2))), 640, 150, out, col, start=4)
    show(frame, chip_img('menerima ≠ menyetujui semua perilaku', F_BLACK, 30, LTEAL, INK, 66, 26), CX, 1270, t, at('Menerima'), at('Lima') - 0.1, 'pop')


# 4 · 自己覚知 (bukan bagian 7 prinsip)
def s4(frame, t):
    if not (T_LALU <= t < T_INGAT):
        return
    out = T_INGAT - 0.2
    head(frame, t, 0, '自己覚知', PURP, 0, at('jiko', 2), out, 88)
    show(frame, idn('mengenal diri sendiri', PURP, 34), CX, 580, t, at('mengenal'), out, 'up', dist=14)
    show(frame, magnifier(220, PURP), CX, 790, t, at('mengenal') + 0.2, out, 'pop', bob=3)
    for i, (jp, ii, w) in enumerate((('価値観', 'nilai', 'nilai'), ('くせ', 'kebiasaan', 'kebiasaan'), ('感情', 'emosi', ('emosimu', 2)))):
        x = CX + (i - 1) * 290
        tw = at(*w) if isinstance(w, tuple) else at(w)
        show(frame, chip(jp, LPURP, INK, 42), x, 1030, t, tw, out, 'pop')
        show(frame, idn(ii, PURP, 28), x, 1105, t, tw + 0.15, out, 'up', dist=12)
    show(frame, chip_img('tambahan · bukan bagian 7 prinsip', F_BLACK, 28, PURP, WHITE, 60, 24), CX, 1240, t, at('supaya', 1), out, 'pop')


# 5 · INGAT
def s5(frame, t):
    if T_INGAT <= t < QUIZ_IN + 0.6:
        ingat(frame, t, T_INGAT, (('1', 'ラポール → 7原則', 'まず信頼関係', at('Pertama'), LTEAL),
                                  ('2', '受容・統制された情緒的関与', '受け止めて、自分の感情はコントロール', at('Terima', 2), LCOR),
                                  ('3', '自己決定', '決めるのは利用者', at('hormati'), LTEAL)))


# 6 · KUIS (jawaban tidak dibuka)
def s6(frame, t):
    if QUIZ_IN <= t < CTA_IN + 0.6:
        kuis(frame, t, QUIZ_IN, at('kuis'), 'Ito-san', at('Ito-san'), True,
             (('suka mandi sore', at('suka')), ('ditawari jam sore', at('menawarkan')),
              ('tetap menolak', at('tetap', 2)), ('“Menolak terus itu salah”', at('berkata'))),
             'Prinsip mana yang dilanggar?', at('Prinsip', 3),
             ('個別化', None, at('A'), 64), ('非審判的態度', None, at('B', 1), 64), at('taido', 2, end=True) + 0.3)


WIPES = ((T_HARI - 0.2, TEAL), (T_UNTUK - 0.2, YEL), (T_EMPAT - 0.2, CORAL), (T_LALU - 0.2, PURP), (T_INGAT - 0.2, TEAL))


def render(fi):
    t = fi / FPS
    frame = base_frame(t)
    intro(frame, t)
    for f in (s1, s2, s3a, s3b, s4, s5):
        f(frame, t)
    for t0, col in WIPES:
        wipe(frame, t, t0, col, 0.5)
    s6(frame, t)
    cta_scene(frame, t, CTA_IN, times=(at('Simpan'), at('Follow'), at('Tulis')), ep='32')
    top_label_at(frame, t, '介護の基本 ｜ 介護の基本⑤　援助関係', QUIZ_IN, STARS)
    if t < QUIZ_IN:
        caption(frame, t)
    progress(frame, t, DUR, QUIZ_IN, CTA_IN)
    return frame


if __name__ == '__main__':
    main(render, FRAMES, FPS)
