import { makeScalarTransformAnimation } from "./scalarTransformAnimation";
import { clampDemo } from "../components/MiniDemo/scalar/scalarTransforms";
import { clamp as clampFormula } from "../formulas/animation/Clamp";

export default makeScalarTransformAnimation(clampDemo, clampFormula);
