import { makeScalarTransformAnimation } from "./scalarTransformAnimation";
import { wrapDemo } from "../components/MiniDemo/scalar/scalarTransforms";
import { wrap as wrapFormula } from "../formulas/animation/Wrap";

export default makeScalarTransformAnimation(wrapDemo, wrapFormula);
