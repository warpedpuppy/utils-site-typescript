import { makeScalarTransformAnimation } from "./scalarTransformAnimation";
import { smoothstepDemo } from "../components/MiniDemo/scalar/scalarTransforms";
import { smoothstep as smoothstepFormula } from "../formulas/animation/Smoothstep";

export default makeScalarTransformAnimation(smoothstepDemo, smoothstepFormula);
