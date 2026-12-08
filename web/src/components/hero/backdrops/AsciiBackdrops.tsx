"use client";

import { AsciiBackdrop } from "../ascii/engine";
import { cumoCloudProgram, sparseWaveProgram } from "../ascii/programs";

/** E · Chmurka (dawny znak Cumo) w ASCII */
export const CumoAsciiBackdrop = () => <AsciiBackdrop program={cumoCloudProgram} baseColor="#B7AFA1" />;
/** G · Fala ASCII 2.0 */
export const SparseWaveBackdrop = () => <AsciiBackdrop program={sparseWaveProgram} baseColor="#C3BCAF" />;
