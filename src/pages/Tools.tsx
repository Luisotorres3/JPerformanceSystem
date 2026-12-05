import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  Dumbbell,
  Gauge,
  HeartPulse,
  Salad,
  Timer,
  Trophy,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

type ToolId = "rm" | "calories" | "pace" | "zones" | "predictor";

const tools: { id: ToolId; label: string; description: string; icon: typeof Dumbbell }[] = [
  { id: "rm", label: "Calculadora de RM", description: "Estima tu repetición máxima", icon: Dumbbell },
  { id: "pace", label: "Ritmo", description: "Planifica tu carrera", icon: Timer },
  { id: "predictor", label: "Marcas", description: "Proyecta otros tiempos", icon: Trophy },
  { id: "calories", label: "Calorías", description: "Orienta tu alimentación", icon: Salad },
  { id: "zones", label: "Zonas FC", description: "Ajusta tu intensidad", icon: HeartPulse },
];

const formatTime = (totalSeconds: number) => {
  const safeSeconds = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
};

function NumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
}) {
  const [draftValue, setDraftValue] = useState(String(value));

  useEffect(() => {
    setDraftValue(String(value));
  }, [value]);

  const handleChange = (rawValue: string) => {
    if (rawValue === "") {
      setDraftValue("");
      return;
    }

    const normalizedValue = rawValue.replace(/^0+(?=\d)/, "");
    setDraftValue(normalizedValue);
    const parsedValue = Number(normalizedValue);
    if (Number.isFinite(parsedValue) && parsedValue >= min && parsedValue <= max) {
      onChange(parsedValue);
    }
  };

  const handleBlur = () => {
    const parsedValue = Number(draftValue);
    if (draftValue === "" || !Number.isFinite(parsedValue) || parsedValue < min || parsedValue > max) {
      setDraftValue("0");
      onChange(0);
      return;
    }

    const normalizedValue = String(parsedValue);
    setDraftValue(normalizedValue);
    onChange(parsedValue);
  };

  return (
    <label className="tool-field" htmlFor={id}>
      <span>{label}</span>
      <span className="tool-input-wrap">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={draftValue}
          onChange={(event) => handleChange(event.currentTarget.value)}
          onBlur={handleBlur}
        />
        {suffix && <small>{suffix}</small>}
      </span>
    </label>
  );
}

function RmCalculator() {
  const [weight, setWeight] = useState(80);
  const [reps, setReps] = useState(5);
  const safeWeight = Math.min(500, Math.max(1, weight));
  const safeReps = Math.min(15, Math.max(1, reps));
  const oneRm = safeReps === 1 ? safeWeight : safeWeight * (1 + safeReps / 30);
  const roundedRm = Math.round(oneRm * 2) / 2;
  const percentages = [100, 95, 90, 85, 80, 75, 70];

  return (
    <div className="calculator-layout">
      <div className="calculator-form">
        <div className="calculator-heading">
          <Dumbbell aria-hidden="true" />
          <div>
            <h2>Calculadora de RM</h2>
            <p>Estima tu fuerza máxima en press de banca, sentadilla o peso muerto.</p>
          </div>
        </div>
        <div className="tool-fields two-columns">
          <NumberField id="rm-weight" label="Peso levantado" value={weight} onChange={setWeight} min={1} max={500} step={0.5} suffix="kg" />
          <NumberField id="rm-reps" label="Repeticiones" value={reps} onChange={setReps} min={1} max={15} />
        </div>
        <p className="tool-note">
          Estimación mediante la fórmula de Epley, especialmente útil para press de banca, sentadilla y peso muerto. Utiliza una serie exigente de entre 2 y 10 repeticiones con buena técnica.
        </p>
      </div>
      <aside className="tool-result" aria-live="polite">
        <span className="result-label">Tu 1RM estimado</span>
        <strong>{roundedRm.toLocaleString("es-ES")}<small> kg</small></strong>
        <p>Una referencia práctica para programar tus cargas.</p>
        <div className="rm-table">
          {percentages.map((percentage) => (
            <div key={percentage}>
              <span>{percentage}%</span>
              <b>{(Math.round((roundedRm * percentage) / 100 * 10) / 10).toLocaleString("es-ES")} kg</b>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function CaloriesCalculator() {
  const [sex, setSex] = useState<"male" | "female">("male");
  const [age, setAge] = useState(30);
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [activity, setActivity] = useState(1.55);
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">("maintain");

  const result = useMemo(() => {
    const safeAge = Math.min(90, Math.max(16, age));
    const safeWeight = Math.min(250, Math.max(35, weight));
    const safeHeight = Math.min(230, Math.max(130, height));
    const bmr = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge + (sex === "male" ? 5 : -161);
    const goalFactor = goal === "lose" ? 0.85 : goal === "gain" ? 1.1 : 1;
    const calories = Math.round((bmr * activity * goalFactor) / 50) * 50;
    const proteinPerKg = goal === "lose" ? 2 : 1.8;
    const protein = Math.round(safeWeight * proteinPerKg);
    const fat = Math.round(safeWeight * 0.8);
    const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
    return { calories, protein, fat, carbs };
  }, [activity, age, goal, height, sex, weight]);

  return (
    <div className="calculator-layout">
      <div className="calculator-form">
        <div className="calculator-heading">
          <Salad aria-hidden="true" />
          <div>
            <h2>Calorías y macros</h2>
            <p>Obtén un punto de partida sencillo según tu objetivo.</p>
          </div>
        </div>
        <fieldset className="tool-choice">
          <legend>Sexo usado por la fórmula</legend>
          <div>
            <button type="button" className={sex === "male" ? "active" : ""} aria-pressed={sex === "male"} onClick={() => setSex("male")}>Hombre</button>
            <button type="button" className={sex === "female" ? "active" : ""} aria-pressed={sex === "female"} onClick={() => setSex("female")}>Mujer</button>
          </div>
        </fieldset>
        <div className="tool-fields three-columns">
          <NumberField id="cal-age" label="Edad" value={age} onChange={setAge} min={16} max={90} suffix="años" />
          <NumberField id="cal-weight" label="Peso" value={weight} onChange={setWeight} min={35} max={250} step={0.5} suffix="kg" />
          <NumberField id="cal-height" label="Altura" value={height} onChange={setHeight} min={130} max={230} suffix="cm" />
        </div>
        <div className="tool-selects">
          <label className="tool-field" htmlFor="cal-activity">
            <span>Actividad semanal</span>
            <select id="cal-activity" value={activity} onChange={(event) => setActivity(Number(event.target.value))}>
              <option value={1.2}>Poca actividad</option>
              <option value={1.375}>1–3 entrenamientos</option>
              <option value={1.55}>3–5 entrenamientos</option>
              <option value={1.725}>6–7 entrenamientos</option>
            </select>
          </label>
          <label className="tool-field" htmlFor="cal-goal">
            <span>Objetivo</span>
            <select id="cal-goal" value={goal} onChange={(event) => setGoal(event.target.value as typeof goal)}>
              <option value="lose">Perder grasa</option>
              <option value="maintain">Mantener peso</option>
              <option value="gain">Ganar masa muscular</option>
            </select>
          </label>
        </div>
        <p className="tool-note">Estimación general con Mifflin-St Jeor. Observa tu evolución durante 2–3 semanas antes de ajustar.</p>
      </div>
      <aside className="tool-result calories-result" aria-live="polite">
        <span className="result-label">Objetivo diario aproximado</span>
        <strong>{result.calories.toLocaleString("es-ES")}<small> kcal</small></strong>
        <p>Prioriza la constancia. Un día aislado no define el progreso.</p>
        <div className="macro-grid">
          <div><b>{result.protein} g</b><span>Proteína</span></div>
          <div><b>{result.carbs} g</b><span>Carbohidratos</span></div>
          <div><b>{result.fat} g</b><span>Grasas</span></div>
        </div>
      </aside>
    </div>
  );
}

function PaceCalculator() {
  const [calculation, setCalculation] = useState<"pace" | "time" | "distance">("pace");
  const [distance, setDistance] = useState(8);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(45);
  const [seconds, setSeconds] = useState(0);
  const [paceMinutes, setPaceMinutes] = useState(5);
  const [paceSeconds, setPaceSeconds] = useState(0);

  const enteredDistance = Math.min(500, Math.max(0.1, distance));
  const enteredTime = Math.max(0, hours * 3600 + minutes * 60 + seconds);
  const enteredPace = Math.max(0, paceMinutes * 60 + paceSeconds);
  const hasValidInputs = calculation === "time"
    ? enteredPace > 0
    : calculation === "distance"
      ? enteredTime > 0 && enteredPace > 0
      : enteredTime > 0;
  const result = useMemo(() => {
    if (!hasValidInputs) return null;
    if (calculation === "time") {
      return { distance: enteredDistance, time: enteredDistance * enteredPace, pace: enteredPace };
    }
    if (calculation === "distance") {
      return { distance: enteredTime / enteredPace, time: enteredTime, pace: enteredPace };
    }
    return { distance: enteredDistance, time: enteredTime, pace: enteredTime / enteredDistance };
  }, [calculation, enteredDistance, enteredPace, enteredTime, hasValidInputs]);

  const speed = result ? 3600 / result.pace : 0;
  const splits: number[] = [];
  if (result) {
    const splitStep = result.distance <= 10 ? 1 : 5;
    splits.push(...Array.from(
      { length: Math.min(100, Math.floor(result.distance / splitStep)) },
      (_, index) => (index + 1) * splitStep,
    ));
    if (Math.abs((splits.at(-1) ?? 0) - result.distance) > 0.01) splits.push(result.distance);
  }
  const formattedDistance = result
    ? result.distance.toLocaleString("es-ES", { maximumFractionDigits: 2 })
    : "—";
  const invalidMessage = calculation !== "time" && enteredTime === 0
    ? "Introduce un tiempo mayor que 00:00:00 para calcular el resultado."
    : "Introduce un ritmo mayor que 00:00 min/km para calcular el resultado.";

  return (
    <div className="calculator-layout">
      <div className="calculator-form">
        <div className="calculator-heading">
          <Timer aria-hidden="true" />
          <div>
            <h2>Ritmo de carrera</h2>
            <p>Combina distancia, tiempo y ritmo para calcular la variable que te falta.</p>
          </div>
        </div>
        <fieldset className="pace-result-selector">
          <legend>Quiero ver como resultado</legend>
          <div>
            <label>
              <input type="radio" name="pace-result" checked={calculation === "distance"} onChange={() => setCalculation("distance")} />
              <span>Distancia</span>
            </label>
            <label>
              <input type="radio" name="pace-result" checked={calculation === "pace"} onChange={() => setCalculation("pace")} />
              <span>Ritmo</span>
            </label>
            <label>
              <input type="radio" name="pace-result" checked={calculation === "time"} onChange={() => setCalculation("time")} />
              <span>Tiempo</span>
            </label>
          </div>
        </fieldset>
        <div className="pace-equation" aria-label="Calculadora de distancia, ritmo y tiempo">
          <section className={`pace-variable ${calculation === "distance" ? "is-result" : ""}`}>
            <header className="pace-variable-heading">
              <span>Distancia</span>
              <small>{calculation === "distance" ? "Resultado" : "Dato de entrada"}</small>
            </header>
            {calculation === "distance" ? (
              <output aria-label="Distancia calculada">{formattedDistance}<small> km</small></output>
            ) : (
              <NumberField id="pace-distance" label="Kilómetros" value={distance} onChange={setDistance} min={0.1} max={500} step={0.1} suffix="km" />
            )}
          </section>

          <div className="pace-equation-symbol" aria-hidden="true">×</div>

          <section className={`pace-variable ${calculation === "pace" ? "is-result" : ""}`}>
            <header className="pace-variable-heading">
              <span>Ritmo</span>
              <small>{calculation === "pace" ? "Resultado" : "Dato de entrada"}</small>
            </header>
            {calculation === "pace" ? (
              <output aria-label="Ritmo calculado">{result ? formatTime(result.pace) : "—"}{result && <small> /km</small>}</output>
            ) : (
              <div className="pace-pair">
                <NumberField id="pace-pace-minutes" label="Min" value={paceMinutes} onChange={setPaceMinutes} min={0} max={59} />
                <NumberField id="pace-pace-seconds" label="Seg" value={paceSeconds} onChange={setPaceSeconds} min={0} max={59} />
              </div>
            )}
          </section>

          <div className="pace-equation-symbol" aria-hidden="true">=</div>

          <section className={`pace-variable ${calculation === "time" ? "is-result" : ""}`}>
            <header className="pace-variable-heading">
              <span>Tiempo</span>
              <small>{calculation === "time" ? "Resultado" : "Dato de entrada"}</small>
            </header>
            {calculation === "time" ? (
              <output aria-label="Tiempo calculado">{result ? formatTime(result.time) : "—"}</output>
            ) : (
              <div className="time-fields">
                <NumberField id="pace-hours" label="H" value={hours} onChange={setHours} min={0} max={48} />
                <NumberField id="pace-minutes" label="Min" value={minutes} onChange={setMinutes} min={0} max={59} />
                <NumberField id="pace-seconds" label="Seg" value={seconds} onChange={setSeconds} min={0} max={59} />
              </div>
            )}
          </section>
        </div>
        <p className="tool-note">Elige arriba el resultado que quieres ver y modifica los otros dos datos. El cálculo se actualiza al instante.</p>
      </div>
      <aside className={`tool-result pace-result ${calculation === "time" ? "time-result" : ""}`} aria-live="polite">
        <span className="result-label">
          {calculation === "pace" ? "Ritmo medio necesario" : calculation === "time" ? "Tiempo estimado" : "Distancia estimada"}
        </span>
        <strong>
          {!result && "—"}
          {result && calculation === "pace" && <>{formatTime(result.pace)}<small> /km</small></>}
          {result && calculation === "time" && formatTime(result.time)}
          {result && calculation === "distance" && <>{formattedDistance}<small> km</small></>}
        </strong>
        {result ? (
          <>
            <div className="speed-line"><Gauge aria-hidden="true" /><span>{speed.toFixed(1).replace(".", ",")} km/h de velocidad media</span></div>
            <div className="splits-list">
              {splits.map((split) => (
                <div key={split}>
                  <span>{Math.abs(split - result.distance) < 0.01 ? `Meta · ${formattedDistance} km` : `${split} km`}</span>
                  <b>{formatTime(result.pace * split)}</b>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="empty-result-message">{invalidMessage}</p>
        )}
      </aside>
    </div>
  );
}

function HeartRateCalculator() {
  const [age, setAge] = useState(30);
  const [resting, setResting] = useState(60);
  const safeAge = Math.min(90, Math.max(16, age));
  const safeResting = Math.min(120, Math.max(35, resting));
  const maxHeartRate = Math.round(208 - 0.7 * safeAge);
  const reserve = Math.max(1, maxHeartRate - safeResting);
  const zones = [
    { name: "Z1 · Recuperación", from: 50, to: 60 },
    { name: "Z2 · Aeróbica", from: 60, to: 70 },
    { name: "Z3 · Tempo", from: 70, to: 80 },
    { name: "Z4 · Umbral", from: 80, to: 90 },
    { name: "Z5 · Máxima", from: 90, to: 100 },
  ];
  const zoneHeartRate = (percentage: number) =>
    Math.round(safeResting + reserve * (percentage / 100));

  return (
    <div className="calculator-layout">
      <div className="calculator-form">
        <div className="calculator-heading">
          <HeartPulse aria-hidden="true" />
          <div>
            <h2>Zonas de frecuencia cardíaca</h2>
            <p>Orienta la intensidad de tus sesiones con el método de Karvonen.</p>
          </div>
        </div>
        <div className="tool-fields two-columns">
          <NumberField id="zones-age" label="Edad" value={age} onChange={setAge} min={16} max={90} suffix="años" />
          <NumberField id="zones-rest" label="FC en reposo" value={resting} onChange={setResting} min={35} max={120} suffix="ppm" />
        </div>
        <p className="tool-note">
          Es una referencia general, no una valoración médica. Si conoces tu frecuencia máxima medida en una prueba, prioriza ese dato.
        </p>
      </div>
      <aside className="tool-result" aria-live="polite">
        <span className="result-label">Frecuencia máxima estimada</span>
        <strong>{maxHeartRate}<small> ppm</small></strong>
        <p>Rangos calculados con tu frecuencia de reserva.</p>
        <div className="result-list">
          {zones.map((zone) => (
            <div key={zone.name}>
              <span>{zone.name}</span>
              <b>{zoneHeartRate(zone.from)}–{zoneHeartRate(zone.to)} ppm</b>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}

function RacePredictor() {
  const [knownDistance, setKnownDistance] = useState(12);
  const [hours, setHours] = useState(1);
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [targetDistance, setTargetDistance] = useState(21);
  const safeKnownDistance = Math.min(500, Math.max(0.1, knownDistance));
  const safeTargetDistance = Math.min(500, Math.max(0.1, targetDistance));
  const knownTime = Math.max(0, hours * 3600 + minutes * 60 + seconds);
  const hasValidTime = knownTime > 0;
  const predictedTime = hasValidTime
    ? knownTime * Math.pow(safeTargetDistance / safeKnownDistance, 1.06)
    : 0;
  const knownPace = hasValidTime ? knownTime / safeKnownDistance : 0;
  const predictedPace = hasValidTime ? predictedTime / safeTargetDistance : 0;
  const formatDistance = (value: number) => value.toLocaleString("es-ES", { maximumFractionDigits: 2 });

  return (
    <div className="calculator-layout">
      <div className="calculator-form">
        <div className="calculator-heading">
          <Trophy aria-hidden="true" />
          <div>
            <h2>Predictor de marcas</h2>
            <p>Proyecta un resultado orientativo a partir de una carrera reciente.</p>
          </div>
        </div>
        <div className="tool-fields two-columns predictor-distances">
          <NumberField id="predictor-known" label="Distancia realizada" value={knownDistance} onChange={setKnownDistance} min={0.1} max={500} step={0.1} suffix="km" />
          <NumberField id="predictor-target" label="Distancia objetivo" value={targetDistance} onChange={setTargetDistance} min={0.1} max={500} step={0.1} suffix="km" />
        </div>
        <div className="time-fields predictor-time">
          <NumberField id="predictor-hours" label="Horas" value={hours} onChange={setHours} min={0} max={12} />
          <NumberField id="predictor-minutes" label="Minutos" value={minutes} onChange={setMinutes} min={0} max={59} />
          <NumberField id="predictor-seconds" label="Segundos" value={seconds} onChange={setSeconds} min={0} max={59} />
        </div>
        <p className="tool-note">
          Proyección mediante la fórmula de Riegel. El recorrido, el clima y la preparación específica pueden cambiar el resultado real.
        </p>
      </div>
      <aside className="tool-result" aria-live="polite">
        <span className="result-label">Tiempo objetivo estimado</span>
        <strong>{hasValidTime ? formatTime(predictedTime) : "—"}</strong>
        {hasValidTime ? (
          <>
            <p>Ritmo aproximado: {formatTime(predictedPace)} por kilómetro.</p>
            <div className="result-list">
              <div><span>Marca de referencia</span><b>{formatDistance(safeKnownDistance)} km · {formatTime(knownTime)}</b></div>
              <div><span>Ritmo de referencia</span><b>{formatTime(knownPace)} /km</b></div>
              <div><span>Distancia objetivo</span><b>{formatDistance(safeTargetDistance)} km</b></div>
              <div><span>Ritmo proyectado</span><b>{formatTime(predictedPace)} /km</b></div>
            </div>
          </>
        ) : (
          <p className="empty-result-message">Introduce un tiempo mayor que 00:00:00 para proyectar tu marca.</p>
        )}
      </aside>
    </div>
  );
}

export default function Tools() {
  const [activeTool, setActiveTool] = useState<ToolId>(() => {
    const hash = window.location.hash.replace("#", "") as ToolId;
    return tools.some((tool) => tool.id === hash) ? hash : "rm";
  });

  const selectTool = (tool: ToolId) => {
    setActiveTool(tool);
    window.history.replaceState(null, "", `${window.location.pathname}#${tool}`);
  };
  const activeToolData = tools.find((tool) => tool.id === activeTool) ?? tools[0];

  return (
    <>
      <Navigation />
      <main id="main-content" className="tools-page route-page">
        <section className="tools-workspace section-space route-main" aria-label="Herramientas deportivas">
          <div className="v2-container">
            <header className="inner-page-title tools-page-title route-heading">
              <h1>Herramientas</h1>
              <p>Calcula, compara y convierte tus objetivos en referencias prácticas para entrenar.</p>
            </header>
            <div className="tools-shell">
              <div className="tools-mobile-picker">
                <label htmlFor="mobile-tool-picker">Elige una herramienta</label>
                <div className="tools-mobile-select">
                  <select
                    id="mobile-tool-picker"
                    value={activeTool}
                    onChange={(event) => selectTool(event.target.value as ToolId)}
                  >
                    {tools.map(({ id, label }) => (
                      <option key={id} value={id}>{label}</option>
                    ))}
                  </select>
                  <ChevronDown aria-hidden="true" />
                </div>
                <p>{activeToolData.description}</p>
              </div>
              <nav className="tools-selector" aria-label="Seleccionar calculadora">
                {tools.map(({ id, label, description, icon: Icon }) => (
                  <button key={id} type="button" className={activeTool === id ? "active" : ""} aria-current={activeTool === id ? "page" : undefined} onClick={() => selectTool(id)}>
                    <Icon aria-hidden="true" />
                    <span><b>{label}</b><small>{description}</small></span>
                    <ArrowRight aria-hidden="true" />
                  </button>
                ))}
              </nav>
              <div className="calculator-stage" id={activeTool}>
                {activeTool === "rm" && <RmCalculator />}
                {activeTool === "calories" && <CaloriesCalculator />}
                {activeTool === "pace" && <PaceCalculator />}
                {activeTool === "zones" && <HeartRateCalculator />}
                {activeTool === "predictor" && <RacePredictor />}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
