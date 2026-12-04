import { describe, expect, it } from "vitest";
import {
  calculateDistanceKm,
  estimateTravelMinutes,
  formatDistanceKm,
  getEstablishmentCoords,
} from "@/lib/geo";

describe("Utilitários de geolocalização", () => {
  it("calcula distância zero para coordenadas idênticas", () => {
    const p = { lat: -23.5668, lng: -46.6914 };
    expect(calculateDistanceKm(p, p)).toBe(0);
  });

  it("calcula distância Haversine realista em São Paulo e entre cidades", () => {
    const pinheiros = getEstablishmentCoords("clinica-horizonte")!;
    const paulista = getEstablishmentCoords("cantina-dona-clara")!;
    const campinas = getEstablishmentCoords("laboratorio-vida")!;

    const spDist = calculateDistanceKm(pinheiros, paulista);
    expect(spDist).toBeGreaterThan(3.5);
    expect(spDist).toBeLessThan(5.0);

    const interCityDist = calculateDistanceKm(pinheiros, campinas);
    expect(interCityDist).toBeGreaterThan(80);
    expect(interCityDist).toBeLessThan(100);
  });

  it("formata distâncias em metros, km decimais pt-BR e km inteiros", () => {
    expect(formatDistanceKm(0.02)).toBe("50 m");
    expect(formatDistanceKm(0.42)).toBe("400 m");
    expect(formatDistanceKm(1.24)).toBe("1,2 km");
    expect(formatDistanceKm(125.6)).toBe("126 km");
  });

  it("estima tempo de trajeto urbano com mínimo de 2 minutos", () => {
    expect(estimateTravelMinutes(0.1)).toBeGreaterThanOrEqual(2);
    expect(estimateTravelMinutes(4)).toBeGreaterThanOrEqual(8);
    expect(estimateTravelMinutes(4)).toBeLessThanOrEqual(15);
    expect(estimateTravelMinutes(20)).toBeGreaterThanOrEqual(50);
  });
});
