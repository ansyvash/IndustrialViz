import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/roboto-condensed/latin-700.css';
import '@fontsource/roboto-condensed/cyrillic-700.css';
import '@fontsource/roboto-condensed/cyrillic-ext-700.css';
import {YardView} from './YardView.jsx';
import {estimate} from './economics.js';
import {ramp} from './yard.js';
import './film.css';

const format = new Intl.NumberFormat('uk-UA', {maximumFractionDigits: 2});
const n = value => format.format(value);
const starts = [0, 3.45, 7.2, 11.65, 15.65];
const labels = ['Приймання', 'Сортність', 'Переміщення', 'Обсяг', 'Підсумок'];

export function TimberFilm(props) {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const stage = starts.findLastIndex(start => t >= start);
  const e = estimate(props);
  const chapters = [
    {title: 'Партія деревини', caption: 'Вантажівка прибуває на приймання.', label: 'Обсяг поставки', value: props.truckVolume, unit: 'м³', note: 'За накладною весь обсяг має одну ціну.'},
    {title: 'Перевірка сортності', caption: 'Контроль визначає частку нижчого сорту.', label: 'Обсяг нижчого сорту', value: e.mismatchVolume, unit: 'м³', note: n(props.truckVolume) + ' м³ × ' + n(props.mismatchPercent) + ' % партії'},
    {title: 'Ціна різниці', caption: 'Рейковий кран переносить колоду на транспортер.', label: 'Переплата за машину', value: e.perTruck, unit: 'грн', note: n(e.mismatchVolume) + ' м³ × ' + n(e.priceGap) + ' грн/м³'},
    {title: 'Місячний обсяг', caption: 'Транспортер подає колоду далі по лінії.', label: 'Умовна переплата за місяць', value: e.perMonth, unit: 'грн', note: n(props.monthlyVolume) + ' м³ × ' + n(props.mismatchPercent) + ' % × ' + n(e.priceGap) + ' грн/м³'},
    {title: 'Річна переплата', caption: 'Той самий обсяг і ціни протягом 12 місяців.', label: 'Умовна переплата за рік', value: e.perYear, unit: 'грн', note: n(e.perMonth) + ' грн/місяць × 12 місяців'}
  ];
  const shot = chapters[stage];
  const p = ramp(t, starts[stage], starts[stage] + .65);
  const count = p === 1 ? shot.value : Math.round(shot.value * p);
  return <AbsoluteFill className="sheet">
    <header><strong>HORS<span className="slash">/</span></strong><span>IndustrialViz</span></header>
    <main>
      <div className="eyebrow"><b>ЛІСОПРИЙМАННЯ</b><i/>НАВЧАЛЬНА МОДЕЛЬ</div>
      <h1>{shot.title}</h1>
      <p className="caption">{shot.caption}</p>
    </main>
    <div className="drawing">
      <div className="drawingLabel">СХЕМА ДІЛЬНИЦІ</div>
      <YardView seconds={t} cameraAngle={props.cameraAngle} truckCabModel={props.truckCabModel} hasMismatch={props.mismatchPercent > 0}/>
      <div className="sequence">{labels.map((label, i) => <div key={label} className={stage === i ? 'active' : ''}>
        <span className="track"><i style={{width: (i < stage ? 100 : i > stage ? 0 : 100 * (t - starts[i]) / ((starts[i+1] ?? durationInFrames/fps) - starts[i])) + '%'}}/></span>{label}</div>)}</div>
    </div>
    <section className="result"><div className="resultLabel"><i/>{shot.label}</div>
      <div className="amount">{n(count)} <small>{shot.unit}</small></div>
      <div className="formula">{shot.note}</div>
    </section>
    <section className="prices">
      <div><label>Ціна за накладною</label><b>{n(props.invoicedPrice)} <small>грн/м³</small></b></div>
      <div><label>Ціна нижчого сорту</label><b>{n(props.actualGradePrice)} <small>грн/м³</small></b></div>
    </section>
    <footer>Умовний приклад <span>Частка за об’ємом · {n(props.mismatchPercent)} %</span></footer>
  </AbsoluteFill>;
}
