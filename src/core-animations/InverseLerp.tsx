import { makeScalarTransformAnimation } from "./scalarTransformAnimation";
import { inverseLerpDemo } from "../components/MiniDemo/scalar/scalarTransforms";
import { inverseLerp as inverseLerpFormula } from "../formulas/animation/InverseLerp";

export default makeScalarTransformAnimation(inverseLerpDemo, inverseLerpFormula);
