# The ear must refuse the two takes that drifted and pass a good one. No audio: the sounds are the ones heard on 2026-12-27.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ear import score
lex = {"gaf": {"prefix": "(?:و|ف)?(?:ال)?(?:ب)?", "stems": ["قبل", "قدام(?:ك)?", "[تي]?لاقيها", "[تي]?وقف", "قريبه", "دقيقه"]}, "ear": {"pass_share": .8, "min_words": 3}}
soft_q = [("بوقف", "byɛf"), ("القريبة", "lriːbø"), ("قدّامك", "udaːmak"), ("توقف", "twʔav"), ("وتلاقيها", "utlaʔiha"), ("قبل", "ɡebil")]
soft_t = [("ثلاث", "talaː"), ("الثالثة.", "talte"), ("مثلك،", "mitlak"), ("ثانية", "taːnije")]
good = [("قبل", "ɡabl"), ("دقيقة", "deɡiːɡa"), ("قدّامك", "ɡuddaːmak"), ("وتلاقيها", "utlaɡiːha"), ("ثلاث", "θlaː"), ("ثاني", "fɛneː"), ("الثنتين،", "ɪsenteːn"), ("ثابتين", "θeaptiːn"), ("التطبيق.", "nutatviq")]
assert score(soft_q, lex)["pass"] is False and score(soft_q, lex)["gaf"] == [1, 3]
assert score(soft_t, lex)["pass"] is False
g = score(good, lex)
assert g["pass"] is True and g["gaf"] == [4, 4], g
unclear = score([("قبل", "blm"), ("قبل", "ɡabl"), ("دقيقة", "deɡiːɡa"), ("توقف", "uːɡaf")], lex)
assert unclear["pass"] is True and unclear["unclear"] == 1, unclear
# A first sound that landed at the end of the word before still counts; a sound that word owns does not.
late = score([("اللي", "illiɡu"), ("قدّامك", "uddaːmak"), ("نادي", "naːdiθ"), ("ثاني", "aːniʕa")], lex)
assert late["gaf"] == [1, 1] and late["tha"] == [1, 1], late
assert score([("دقيقة", "daʔiɡ"), ("قدّامك", "uddaːmak")], lex)["gaf"][0] < 2
assert score([("سوا", "sawa")], lex)["pass"] is True
# The four posted takes as they were really heard: (words heard right on ق, on ث, and every miss).
lex["gaf"]["stems"] += ["قدامه", "قدامي(?:ه)?", "قريبين", "قوي", "قلب(?:ك|ه)", "بدق", "دق", "قالت"]
def take(gaf, tha, misses):
    return score([("قبل", "ɡabl")] * gaf + [("ثانية", "θaːnja")] * tha + [x for m in misses for x in (("ما", "ma"), m)], lex)
t23 = take(5, 4, [("قبل", "dʒabil"), ("ثلاث", "latχ"), ("قبل", "blm")])
t25 = take(15, 17, [("ثلاث", "aːb"), ("قدّامه.", "daːmuʃ"), ("القدّامية،", "lqadaːmiːb"), ("الثقيلة.", "tɡiːl"), ("قبل", "bil"), ("اثنين", "nenu"), ("ثابتين", "taːbtiːnu"), ("القريبين", "lqaribiːn"), ("قوي.", "qaʊna")])
t24 = take(19, 0, [("ثلاث", "laːtʃ"), ("الثالثة!", "talte"), ("مثلك", "itlakba"), ("ثانياً:", "aːnianɡa"), ("ثلاثين", "alatiːn"), ("ثانية،", "taːnjadʒaː"), ("قلبك", "lbakmi")])
t27 = take(1, 6, [("بوقف", "bʔefq"), ("القريبة", "lriːbømə"), ("قدّامك", "ʔudaːmak"), ("توقف", "ʔafɣi"), ("وتلاقيها", "tlaʔihaf")])
assert t23["pass"] and t25["pass"] and not t24["pass"] and not t27["pass"], (t23, t25, t24, t27)
print("ear: ok")
