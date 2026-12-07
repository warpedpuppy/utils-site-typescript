import { makeScalarTransformAnimation } from "./scalarTransformAnimation";
import { mapRangeDemo } from "../components/MiniDemo/scalar/scalarTransforms";
import { mapRange as mapRangeFormula } from "../formulas/animation/MapRange";

export default makeScalarTransformAnimation(mapRangeDemo, mapRangeFormula);
