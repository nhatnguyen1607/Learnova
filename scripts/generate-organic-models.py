# Source SMILES encode the neutral forms and specify stereochemistry where named.
# Regenerate with: python scripts/generate-organic-models.py
import json
from pathlib import Path

from rdkit import Chem, rdBase
from rdkit.Chem import AllChem, rdDepictor, rdMolDescriptors

ROOT = Path(__file__).resolve().parents[1]
CURRICULUM = r"""
ankan|metan|Metan|Methane|C|Carbon ở tâm hình tứ diện. Bốn liên kết C–H có góc gần 109,5°.
ankan|etan|Etan|Ethane|CC|Hai nhóm metyl nối qua một liên kết đơn C–C.
anken|etilen|Etilen|Ethene Ethylene|C=C|Hai carbon và bốn hiđro tạo cấu trúc gần như phẳng quanh liên kết đôi.
ankin|axetilen|Axetilen|Ethyne Acetylene|C#C|Liên kết ba C≡C tạo cấu trúc thẳng với góc 180°.
aren|benzen|Benzen|Benzene|c1ccccc1|Vòng sáu carbon phẳng. Electron π phân bố trên cả vòng.
ancol|etanol|Etanol|Ethanol|CCO|Nhóm hydroxyl –OH có thể tạo liên kết hiđro với nước.
axit|axetic|Axit axetic|Acetic acid Ethanoic acid|CC(=O)O|Axit yếu trong giấm. Nhóm cacboxyl có cả C=O và O–H.
este|etyl-axetat|Etyl axetat|Ethyl acetate|CC(=O)OCC|So sánh cầu –O– trong este với liên kết đôi C=O cạnh nó.
ankan|propan|Propan|Propane|CCC
ankan|butan|Butan|Butane|CCCC
ankan|pentan|Pentan|Pentane|CCCCC
ankan|hexan|Hexan|Hexane|CCCCCC
ankan|heptan|Heptan|Heptane|CCCCCCC
ankan|octan|Octan|Octane|CCCCCCCC
ankan|nonan|Nonan|Nonane|CCCCCCCCC
ankan|decan|Đecan|Decane|CCCCCCCCCC
ankan|isobutan|2-Metylpropan|Isobutane 2-Methylpropane|CC(C)C
ankan|isopentan|2-Metylbutan|Isopentane 2-Methylbutane|CC(C)CC
ankan|neopentan|2,2-Đimetylpropan|Neopentane 2,2-Dimethylpropane|CC(C)(C)C
ankan|2-metylpentan|2-Metylpentan|2-Methylpentane|CC(C)CCC
ankan|3-metylpentan|3-Metylpentan|3-Methylpentane|CCC(C)CC
anken|propen|Propen|Propene Propylene|CC=C
anken|but-1-en|But-1-en|1-Butene|C=CCC
anken|cis-but-2-en|cis-But-2-en|cis-2-Butene Z-but-2-ene|C/C=C\C|Hai nhóm metyl ở cùng phía liên kết đôi.
anken|trans-but-2-en|trans-But-2-en|trans-2-Butene E-but-2-ene|C/C=C/C|Hai nhóm metyl ở hai phía đối diện của liên kết đôi.
anken|isobuten|2-Metylpropen|Isobutene 2-Methylpropene|C=C(C)C
anken|pent-1-en|Pent-1-en|1-Pentene|C=CCCC
anken|hex-1-en|Hex-1-en|1-Hexene|C=CCCCC
anken|butadien|Buta-1,3-đien|1,3-Butadiene|C=CC=C|Hai liên kết đôi cách nhau một liên kết đơn tạo hệ liên hợp.
anken|isopren|Isopren|Isoprene|C=C(C)C=C
ankin|propin|Propin|Propyne|CC#C
ankin|but-1-in|But-1-in|1-Butyne|C#CCC
ankin|but-2-in|But-2-in|2-Butyne|CC#CC
ankin|pent-1-in|Pent-1-in|1-Pentyne|C#CCCC
ankin|pent-2-in|Pent-2-in|2-Pentyne|CC#CCC
ankin|hex-1-in|Hex-1-in|1-Hexyne|C#CCCCC
vong|xiclopropan|Xiclopropan|Cyclopropane|C1CC1|Vòng ba carbon có góc C–C–C gần 60°, nhỏ hơn góc tứ diện.
vong|xiclobutan|Xiclobutan|Cyclobutane|C1CCC1
vong|xiclopentan|Xiclopentan|Cyclopentane|C1CCCC1
vong|xiclohexan|Xiclohexan|Cyclohexane|C1CCCCC1|Xem cấu dạng ghế của vòng sáu carbon khi xoay hình 3D.
vong|xicloheptan|Xicloheptan|Cycloheptane|C1CCCCCC1
vong|xiclooctan|Xiclooctan|Cyclooctane|C1CCCCCCC1
vong|xiclohexen|Xiclohexen|Cyclohexene|C1=CCCCC1
vong|metylxiclohexan|Metylxiclohexan|Methylcyclohexane|CC1CCCCC1
aren|toluen|Toluen|Toluene Methylbenzene|Cc1ccccc1
aren|o-xilen|o-Xilen|o-Xylene 1,2-Dimethylbenzene|Cc1ccccc1C
aren|m-xilen|m-Xilen|m-Xylene 1,3-Dimethylbenzene|Cc1cccc(C)c1
aren|p-xilen|p-Xilen|p-Xylene 1,4-Dimethylbenzene|Cc1ccc(C)cc1
aren|stiren|Stiren|Styrene Vinylbenzene|C=Cc1ccccc1
aren|etylbenzen|Etylbenzen|Ethylbenzene|CCc1ccccc1
aren|naphtalen|Naphtalen|Naphthalene|c1ccc2ccccc2c1
aren|antraxen|Antraxen|Anthracene|c1ccc2cc3ccccc3cc2c1
aren|biphenyl|Biphenyl|Biphenyl|c1ccccc1-c1ccccc1
ancol|metanol|Metanol|Methanol|CO
ancol|propan-1-ol|Propan-1-ol|1-Propanol|CCCO
ancol|propan-2-ol|Propan-2-ol|2-Propanol Isopropanol|CC(O)C
ancol|butan-1-ol|Butan-1-ol|1-Butanol|CCCCO
ancol|butan-2-ol|Butan-2-ol|2-Butanol|CCC(C)O
ancol|isobutanol|2-Metylpropan-1-ol|Isobutanol|CC(C)CO
ancol|tert-butanol|2-Metylpropan-2-ol|tert-Butanol|CC(C)(C)O
ancol|etylen-glycol|Etylen glycol|Ethylene glycol Ethane-1,2-diol|OCCO
ancol|glycerol|Glycerol|Glycerol Glycerin|OCC(O)CO|Có ba nhóm hydroxyl –OH trên ba carbon.
ancol|xiclohexanol|Xiclohexanol|Cyclohexanol|OC1CCCCC1
ancol|ancol-benzylic|Ancol benzylic|Benzyl alcohol|OCc1ccccc1|Nhóm –OH nối với carbon –CH₂– cạnh vòng thơm.
andehit|foman-dehit|Fomanđehit|Formaldehyde Methanal|C=O
andehit|axetan-dehit|Axetanđehit|Acetaldehyde Ethanal|CC=O
andehit|propanal|Propanal|Propionaldehyde|CCC=O
andehit|butanal|Butanal|Butyraldehyde|CCCC=O
andehit|isobutanal|2-Metylpropanal|Isobutyraldehyde|CC(C)C=O
andehit|pentanal|Pentanal|Valeraldehyde|CCCCC=O
andehit|benzandehit|Benzanđehit|Benzaldehyde|O=Cc1ccccc1
andehit|cinnamandehit|trans-Cinnamanđehit|trans-Cinnamaldehyde|O=C/C=C/c1ccccc1
andehit|vanillin|Vanillin|Vanillin|COc1cc(C=O)ccc1O|Có nhóm anđehit, ete và hydroxyl phenol trên cùng một vòng thơm.
andehit|furfural|Furfural|Furfural Furan-2-carbaldehyde|O=Cc1ccco1
xeton|axeton|Axeton|Acetone Propanone|CC(=O)C
xeton|butan-2-on|Butan-2-on|2-Butanone Methyl ethyl ketone|CC(=O)CC
xeton|pentan-2-on|Pentan-2-on|2-Pentanone|CC(=O)CCC
xeton|pentan-3-on|Pentan-3-on|3-Pentanone|CCC(=O)CC
xeton|metylisobutyl-xeton|4-Metylpentan-2-on|Methyl isobutyl ketone|CC(=O)CC(C)C
xeton|xiclohexanon|Xiclohexanon|Cyclohexanone|O=C1CCCCC1
xeton|axetophenon|Axetophenon|Acetophenone|CC(=O)c1ccccc1
xeton|benzophenon|Benzophenon|Benzophenone|O=C(c1ccccc1)c1ccccc1
axit|fomic|Axit fomic|Formic acid Methanoic acid|O=CO
axit|propionic|Axit propionic|Propionic acid|CCC(=O)O
axit|butyric|Axit butyric|Butyric acid|CCCC(=O)O
axit|valeric|Axit valeric|Valeric acid|CCCCC(=O)O
axit|caproic|Axit caproic|Caproic acid Hexanoic acid|CCCCCC(=O)O
axit|benzoic|Axit benzoic|Benzoic acid|O=C(O)c1ccccc1
axit|lactic|Axit lactic|Lactic acid|CC(O)C(=O)O
axit|oxalic|Axit oxalic|Oxalic acid|O=C(O)C(=O)O
axit|malonic|Axit malonic|Malonic acid|O=C(O)CC(=O)O
axit|succinic|Axit succinic|Succinic acid|O=C(O)CCC(=O)O
axit|citric|Axit citric|Citric acid|O=C(O)CC(O)(CC(=O)O)C(=O)O|Có ba nhóm cacboxyl và một nhóm hydroxyl.
axit|salicylic|Axit salicylic|Salicylic acid|O=C(O)c1ccccc1O
axit|acrylic|Axit acrylic|Acrylic acid|C=CC(=O)O
este|metyl-fomat|Metyl fomat|Methyl formate|COC=O
este|etyl-fomat|Etyl fomat|Ethyl formate|CCOC=O
este|metyl-axetat|Metyl axetat|Methyl acetate|CC(=O)OC
este|propyl-axetat|Propyl axetat|Propyl acetate|CC(=O)OCCC
este|isopropyl-axetat|Isopropyl axetat|Isopropyl acetate|CC(=O)OC(C)C
este|isoamyl-axetat|Isoamyl axetat|Isoamyl acetate|CC(=O)OCCC(C)C
este|metyl-propionat|Metyl propionat|Methyl propionate|CCC(=O)OC
este|etyl-butyrat|Etyl butyrat|Ethyl butyrate|CCCC(=O)OCC
este|metyl-salicylat|Metyl salicylat|Methyl salicylate|COC(=O)c1ccccc1O
ete|dimetyl-ete|Đimetyl ete|Dimethyl ether|COC
ete|dietyl-ete|Đietyl ete|Diethyl ether|CCOCC
ete|etyl-metyl-ete|Etyl metyl ete|Ethyl methyl ether Methoxyethane|CCOC
ete|anisol|Anisol|Anisole Methoxybenzene|COc1ccccc1
ete|tetrahydrofuran|Tetrahydrofuran|Tetrahydrofuran THF|C1CCOC1
phenol|phenol|Phenol|Phenol|Oc1ccccc1
phenol|o-cresol|o-Cresol|o-Cresol 2-Methylphenol|Oc1ccccc1C
phenol|m-cresol|m-Cresol|m-Cresol 3-Methylphenol|Oc1cccc(C)c1
phenol|p-cresol|p-Cresol|p-Cresol 4-Methylphenol|Oc1ccc(C)cc1
phenol|catechol|Catechol|Catechol Benzene-1,2-diol|Oc1ccccc1O
phenol|hydroquinon|Hydroquinon|Hydroquinone Benzene-1,4-diol|Oc1ccc(O)cc1
amin|metylamin|Metylamin|Methylamine|CN
amin|etylamin|Etylamin|Ethylamine|CCN
amin|dimetylamin|Đimetylamin|Dimethylamine|CNC
amin|trietylamin|Trietylamin|Triethylamine|CCN(CC)CC
amin|anilin|Anilin|Aniline|Nc1ccccc1
amit|axetamit|Axetamit|Acetamide|CC(=O)N
amit|formamit|Formamit|Formamide|NC=O
amit|ure|Urê|Urea Carbamide|NC(N)=O
amino-axit|glycin|Glycin|Glycine|NCC(=O)O|Dạng trung hòa minh họa nhóm –NH₂ và –COOH. Trong nước gần trung tính, glycin chủ yếu ở dạng ion lưỡng cực.
amino-axit|alanin|Alanin|Alanine|CC(N)C(=O)O
amino-axit|serin|Serin|Serine|NC(CO)C(=O)O
amino-axit|valin|Valin|Valine|CC(C)C(N)C(=O)O
amino-axit|phenylalanin|Phenylalanin|Phenylalanine|NC(Cc1ccccc1)C(=O)O
halogen|florometan|Florometan|Fluoromethane|CF
halogen|clorometan|Clorometan|Chloromethane|CCl
halogen|cloroetan|Cloroetan|Chloroethane|CCCl
halogen|bromometan|Bromometan|Bromomethane|CBr
halogen|iotometan|Iotometan|Iodomethane|CI
"""

def save(path, rows):
    with path.open("w", encoding="utf-8", newline="\n") as file:
        file.write("[\n")
        file.write(",\n".join(json.dumps(row, ensure_ascii=False, separators=(",", ":")) for row in rows))
        file.write("\n]\n")


def point(molecule, index):
    return tuple(molecule.GetConformer().GetAtomPosition(index))


def compile_catalog():
    catalog, models = [], []
    identities = set()
    ids = set()
    for line in CURRICULUM.strip().splitlines():
        group, slug, name, aliases, smiles, *notes = line.split("|")
        key = f"mol-{slug}"
        molecule = Chem.MolFromSmiles(smiles)
        identity = Chem.MolToSmiles(molecule, isomericSmiles=True)
        if identity in identities or key in ids:
            raise ValueError(f"Duplicate compound: {key}")
        identities.add(identity)
        ids.add(key)

        hydrogens = Chem.AddHs(molecule)
        parameters = AllChem.ETKDGv3()
        parameters.randomSeed = 20261203
        parameters.enforceChirality = True
        if AllChem.EmbedMolecule(hydrogens, parameters) == -1:
            raise ValueError(f"Could not generate a conformer for {key}")
        if AllChem.MMFFHasAllMoleculeParams(hydrogens):
            AllChem.MMFFOptimizeMolecule(hydrogens)
        elif AllChem.UFFHasAllMoleculeParams(hydrogens):
            AllChem.UFFOptimizeMolecule(hydrogens)

        diagram = Chem.Mol(hydrogens)
        rdDepictor.Compute2DCoords(diagram, canonOrient=True)
        atoms = [[atom.GetSymbol(), *map(lambda n: round(n, 3), (
            *point(hydrogens, i), *point(diagram, i)[:2]
        ))] for i, atom in enumerate(hydrogens.GetAtoms())]
        bonds = [[bond.GetBeginAtomIdx(), bond.GetEndAtomIdx(), bond.GetBondTypeAsDouble()]
                 for bond in molecule.GetBonds()]
        bonds.extend([bond.GetBeginAtomIdx(), bond.GetEndAtomIdx(), 1]
                     for bond in hydrogens.GetBonds()
                     if bond.GetBeginAtomIdx() >= molecule.GetNumAtoms() or bond.GetEndAtomIdx() >= molecule.GetNumAtoms())

        catalog.append([key, name, aliases, rdMolDescriptors.CalcMolFormula(molecule), group, *notes])
        models.append([key, atoms, bonds])

    if len(catalog) < 100:
        raise ValueError("Expected at least 100 organic compounds")
    save(ROOT / "lib" / "organic-catalog.json", catalog)
    save(ROOT / "lib" / "organic-models.json", models)
    print(f"Generated {len(catalog)} distinct compounds with RDKit {rdBase.rdkitVersion}")


if __name__ == "__main__":
    compile_catalog()
