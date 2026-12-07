import { makeScalarTransformAnimation } from "./scalarTransformAnimation";
import { lerpDemo } from "../components/MiniDemo/scalar/scalarTransforms";
import { lerp as lerpFormula } from "../formulas/animation/Lerp";

export default makeScalarTransformAnimation(lerpDemo, lerpFormula);
