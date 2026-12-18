/* extra.js: Reaction Runner's OWN additions to the shared bank (data.js is generated from Reaction Rumble + Periodic Pursuit by tools/sync.js and must not be edited).
   core.js appends these. RX: type|reactants|products|hint (coefficients are solved by code; tools/check.js balances and type-checks every line with its own parser).
   IONRAW: formula:ion,ion*count for new precipitates, so they become net ionic gates. Added 2026-12-17 (v1.8). */
var RR_EXTRA={
RX:["Combination|P4 + Cl2|PCl3|Phosphorus comes as P₄: four P atoms make four PCl₃.",
"Combination|S8 + O2|SO2|Sulfur comes as S₈: eight S atoms make eight SO₂.",
"Combination|Li + N2|Li3N|Li⁺ and N³⁻: three lithium per nitrogen, and N₂ brings two N.",
"Combination|Al + N2|AlN|Al³⁺ and N³⁻ balance one to one.",
"Combination|K + O2|K2O|K⁺ and O²⁻: two potassium per oxygen.",
"Decomposition|Pb(NO3)2|PbO + NO2 + O2|Count N first, then fix O with the O₂ at the end.",
"Decomposition|Cu(NO3)2|CuO + NO2 + O2|Same pattern as lead nitrate: N first, O₂ last.",
"Decomposition|NaN3|Na + N2|The air-bag reaction: three N per azide.",
"Decomposition|NH4NO3|N2O + H2O|Balance H with water, then check O.",
"Single displacement|Al + CuSO4|Al2(SO4)3 + Cu|Keep SO₄ together: three on each side.",
"Single displacement|Al + Pb(NO3)2|Al(NO3)3 + Pb|Keep NO₃ together: six on each side.",
"Single displacement|Al + H2SO4|Al2(SO4)3 + H2|Keep SO₄ together; hydrogen comes off as H₂.",
"Single displacement|Fe2O3 + C|Fe + CO2|Carbon takes the oxygen: balance Fe, then O, then C.",
"Double displacement|Mg3N2 + H2O|Mg(OH)2 + NH3|Nitride ions grab H from water: balance Mg, then N, then H.",
"Double displacement|Ca3P2 + H2O|Ca(OH)2 + PH3|Same as the nitride: Ca, then P, then H.",
"Double displacement|Pb(NO3)2 + K2CrO4|PbCrO4 + KNO3|Lead chromate is a yellow solid.",
"Double displacement|BaCl2 + K2CrO4|BaCrO4 + KCl|Barium chromate is a yellow solid.",
"Double displacement|Pb(NO3)2 + Na2SO4|PbSO4 + NaNO3|Lead sulfate is one of the sulfate exceptions.",
"Double displacement|Pb(NO3)2 + NaI|PbI2 + NaNO3|Lead iodide is the classic golden solid.",
"Double displacement|AlCl3 + Na3PO4|AlPO4 + NaCl|Al³⁺ and PO₄³⁻ balance one to one.",
"Double displacement|Ca(NO3)2 + Na2CO3|CaCO3 + NaNO3|Calcium carbonate is chalk: a solid.",
"Double displacement|FeSO4 + NaOH|Fe(OH)2 + Na2SO4|Fe²⁺ needs two OH⁻.",
"Double displacement|Zn(NO3)2 + NaOH|Zn(OH)2 + NaNO3|Most hydroxides are solids.",
"Double displacement|Cu(NO3)2 + Na2CO3|CuCO3 + NaNO3|Most carbonates are solids.",
"Double displacement|Fe(NO3)3 + NaOH|Fe(OH)3 + NaNO3|Fe³⁺ needs three OH⁻.",
"Double displacement|Al2(SO4)3 + KOH|Al(OH)3 + K2SO4|Keep SO₄ together; balance Al, then OH.",
"Double displacement|Ba(NO3)2 + Na3PO4|Ba3(PO4)2 + NaNO3|Ba²⁺ and PO₄³⁻ swap-drop to Ba₃(PO₄)₂.",
"Combustion|C3H7OH + O2|CO2 + H2O|The O inside the alcohol counts too.",
"Combustion|C6H6 + O2|CO2 + H2O|Benzene: double to clear the fraction.",
"Neutralization|H2SO4 + Al(OH)3|Al2(SO4)3 + H2O|Keep SO₄ together, then count water."],
IONRAW:"K2CrO4:K^+*2,CrO4^2-|PbCrO4:Pb^2+,CrO4^2-|BaCrO4:Ba^2+,CrO4^2-|PbSO4:Pb^2+,SO4^2-|AlPO4:Al^3+,PO4^3-|Fe(OH)2:Fe^2+,OH^-*2|Zn(NO3)2:Zn^2+,NO3^-*2|Zn(OH)2:Zn^2+,OH^-*2|CuCO3:Cu^2+,CO3^2-|Fe(NO3)3:Fe^3+,NO3^-*3|Ba3(PO4)2:Ba^2+*3,PO4^3-*2"
};
if(typeof module!=='undefined')module.exports=RR_EXTRA;
