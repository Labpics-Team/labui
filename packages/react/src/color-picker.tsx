'use client';
import { rendererOwnedForm } from '@labpics/ui-core';
import {
  type ColorState,
  type LabColorChangeDetails,
  type LabColorFormat,
  type LabColorPickerMessages,
  type LabColorView,
  clamp,
  colorAlphaChange,
  colorAlphaGradient,
  colorChannelChange,
  colorChannelGradient,
  colorChannels,
  colorEditorChange,
  colorEditorText,
  colorFormats,
  colorFromChannels,
  colorHex,
  colorInGamut,
  colorNumber,
  colorPickerMessages,
  colorViews,
  defaultColor,
  defaultColorState,
  readColor,
  requireColor,
} from '@labpics/ui-core/color-picker/contract';
import {
  colorPlaneKey,
  colorPlanePointer,
  paintColorPlane,
  pickScreenColor,
  releaseColorFeedbackAfterFormAction,
  supportsColorEyeDropper,
} from '@labpics/ui-core/color-picker/runtime';
import { mountMaterialRuntime } from '@labpics/ui-materials';
import { colorPickerProfile } from '@labpics/ui-tokens';
import * as colorPicker from '@zag-js/color-picker';
import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { SegmentedControl } from './segmented-control.js';
import { Switch } from './switch.js';
import { useClientLayoutEffect, useNativeForm } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/color-picker.css';
import '@labpics/ui-materials/material.css';

const module = rendererOwnedForm(colorPicker);
export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (detail: LabColorChangeDetails) => void;
  format?: LabColorFormat;
  defaultFormat?: LabColorFormat;
  onFormatChange?: (format: LabColorFormat) => void;
  view?: LabColorView;
  defaultView?: LabColorView;
  onViewChange?: (view: LabColorView) => void;
  label?: string;
  locale?: string;
  messages?: Partial<LabColorPickerMessages>;
  name?: string;
  form?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  onClose?: () => void;
  id?: string;
  className?: string;
  style?: CSSProperties;
}
/** A draft belongs to one accepted field value and editing revision.
 * Reset or a new accepted edit invalidates it before commit without remounting
 * the input (which would destroy keyboard focus).
 */
function useColorDraft(value: string, revision: number): [string, (text: string) => void] {
  const [stored, setStored] = useState({ value, revision, text: value });
  const current =
    stored.value === value && stored.revision === revision
      ? stored
      : { value, revision, text: value };
  if (current !== stored) setStored(current);
  return [current.text, (text) => setStored({ value, revision, text })];
}

function NumberField({
  id,
  value,
  revision,
  max,
  step,
  label,
  disabled,
  readOnly,
  onCommit,
}: {
  id?: string;
  value: number;
  revision: number;
  max: number;
  step: number;
  label: string;
  disabled: boolean;
  readOnly: boolean;
  onCommit: (value: number) => void;
}): ReactNode {
  const [draft, setDraft] = useColorDraft(colorNumber(value), revision);
  // This edits a channel locally; only the composite color owns the parent form.
  return (
    <input
      id={id}
      className="lab-color-field"
      type="number"
      form=""
      aria-label={label}
      min={0}
      max={max}
      step={step}
      value={draft}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(event) => setDraft(event.currentTarget.value)}
      onBlur={(event) => {
        if (
          draft !== colorNumber(value) &&
          event.currentTarget.value &&
          event.currentTarget.validity.valid &&
          !readOnly
        )
          onCommit(event.currentTarget.valueAsNumber);
        setDraft(colorNumber(value));
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
function CssField({
  value,
  label,
  disabled,
  readOnly,
  errorId,
  onDraft,
  onCommit,
}: {
  value: string;
  label: string;
  disabled: boolean;
  readOnly: boolean;
  errorId?: string;
  onDraft: (value: string) => void;
  onCommit: () => void;
}): ReactNode {
  return (
    <input
      className="lab-color-field lab-color-css"
      aria-label={label}
      aria-invalid={Boolean(errorId) || undefined}
      aria-describedby={errorId}
      value={value}
      disabled={disabled}
      readOnly={readOnly}
      onChange={(event) => onDraft(event.currentTarget.value)}
      onBlur={onCommit}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
function ColorPlane({
  state,
  plane,
  disabled,
  readOnly,
  text,
  showP3,
  showRec2020,
  change,
}: {
  state: ColorState;
  plane: 'lightness' | 'hue';
  disabled: boolean;
  readOnly: boolean;
  text: LabColorPickerMessages;
  showP3: boolean;
  showRec2020: boolean;
  change: (value: string | undefined) => void;
}): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null);
  const max = plane === 'lightness' ? 100 : 360;
  const x = state.lch[plane === 'lightness' ? 0 : 2];
  useClientLayoutEffect(() => {
    if (canvas.current) paintColorPlane(canvas.current, state, plane, showP3, showRec2020);
  });
  const pointer: React.PointerEventHandler<HTMLDivElement> = (event) => {
    if (!disabled && !readOnly) change(colorPlanePointer(event, state, plane));
  };
  return (
    <div className="lab-color-plane" onPointerDown={pointer} onPointerMove={pointer}>
      <canvas ref={canvas} tabIndex={-1} aria-hidden="true" />
      <div
        className="lab-color-thumb"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={`${text[plane]} / ${text.chroma}`}
        aria-roledescription="2d slider"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={x}
        aria-valuetext={`${text[plane]} ${colorNumber(x)}, ${text.chroma} ${colorNumber(state.lch[1])}`}
        aria-disabled={disabled || undefined}
        aria-readonly={readOnly || undefined}
        style={{
          left: `${clamp(x / max) * 100}%`,
          top: `${(1 - clamp(state.lch[1] / 150)) * 100}%`,
          background: state.css,
        }}
        onKeyDown={(event) => {
          if (!disabled && !readOnly) change(colorPlaneKey(event, state, plane));
        }}
      />
    </div>
  );
}
export function ColorPicker({
  value,
  defaultValue = defaultColor,
  onValueChange,
  format,
  defaultFormat = 'hsb',
  onFormatChange,
  view,
  defaultView = 'spectrum',
  onViewChange,
  label = '',
  locale = 'en-US',
  messages = {},
  name,
  form,
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  onClose,
  id,
  className,
  style,
}: ColorPickerProps): ReactNode {
  const generated = useId();
  const machineId = id || generated;
  const root = useRef<HTMLFieldSetElement>(null);
  const surface = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const initial = useRef(defaultValue);
  const eyeRequest = useRef<AbortController>();
  const cancelGamutHold = useRef<() => void>();
  const [heldGamut, setHeldGamut] = useState(false);
  const [localValue, setLocalValue] = useState(defaultValue);
  const [localFormat, setLocalFormat] = useState(defaultFormat);
  const [localView, setLocalView] = useState(defaultView);
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const [notice, setNotice] = useState('');
  const [showP3, setShowP3] = useState(false);
  const [showRec2020, setShowRec2020] = useState(false);
  const [eyeAvailable, setEyeAvailable] = useState(false);
  const [revision, setRevision] = useState(0);
  const currentValue = value ?? localValue;
  const errorId = `${machineId}:error`;
  const parsed = useMemo(() => readColor(currentValue), [currentValue]);
  const state = parsed ?? defaultColorState;
  const currentFormat = colorFormats.includes(format ?? localFormat)
    ? (format ?? localFormat)
    : 'hsb';
  const currentView = colorViews.includes(view ?? localView) ? (view ?? localView) : 'spectrum';
  const text = colorPickerMessages(locale, messages);
  const effectiveDisabled = disabled || fieldsetDisabled;
  const blocked = effectiveDisabled || readOnly;
  const cssValue =
    currentFormat === 'hex' || currentFormat === 'lch'
      ? parsed
        ? colorEditorText(parsed, currentFormat)
        : currentValue
      : undefined;
  // A draft and its error belong to the accepted color and model.
  const cleanCssEdit = {
    color: currentValue,
    format: currentFormat,
    revision,
    draft: cssValue ?? '',
    error: '',
  };
  const [storedCssEdit, setCssEdit] = useState(cleanCssEdit);
  const cssEdit =
    storedCssEdit.color === currentValue &&
    storedCssEdit.format === currentFormat &&
    storedCssEdit.revision === revision
      ? storedCssEdit
      : cleanCssEdit;
  if (cssEdit !== storedCssEdit) setCssEdit(cssEdit);
  const { draft: cssDraft, error } = cssEdit;
  const setError = (error: string) => setCssEdit({ ...cssEdit, error });
  // Settle feedback during the edit; blur still owns the proposal and form value.
  const preview = useMemo(
    () =>
      !blocked && cssValue !== undefined && cssDraft !== cssValue ? readColor(cssDraft) : null,
    [blocked, cssDraft, cssValue],
  );
  const visibleError = preview || cssDraft === cssValue ? '' : error;
  const feedbackColor = value === undefined ? (preview ?? state) : state;
  const gamutWarning = !colorInGamut(feedbackColor);
  const reserveGamut = heldGamut || (value !== undefined && preview && !colorInGamut(preview));
  const releaseGamutHold = () => {
    cancelGamutHold.current?.();
    cancelGamutHold.current = undefined;
    setHeldGamut(false);
  };
  const change = (next: string | undefined) => {
    if (next === undefined || blocked) return;
    const accepted = readColor(next);
    if (!accepted) {
      setError(text.invalid);
      return;
    }
    setNotice('');
    if (value === undefined) setLocalValue(accepted.css);
    setRevision((revision) => revision + 1);
    onValueChange?.({ value: accepted.css });
  };
  const commitCss = () => {
    if (blocked) return;
    if (cssDraft === cssValue) {
      if (error) setError('');
      return;
    }
    const owner = input.current?.form;
    if (value !== undefined && owner && preview && colorInGamut(preview) !== colorInGamut(state)) {
      cancelGamutHold.current?.();
      setHeldGamut(true);
      cancelGamutHold.current = releaseColorFeedbackAfterFormAction(owner, releaseGamutHold);
    }
    change(colorEditorChange(state, cssDraft));
  };
  const hsl = currentFormat === 'hsl';
  const areaChannels = hsl ? state.hsl : state.hsb;
  const areaColor = colorPicker
    .parse(defaultColor)
    .toFormat(hsl ? 'hsla' : 'hsba')
    .withChannelValue('hue', clamp(areaChannels[0], 0, 360))
    .withChannelValue('saturation', clamp(areaChannels[1], 0, 100))
    .withChannelValue(hsl ? 'lightness' : 'brightness', clamp(areaChannels[2], 0, 100))
    .withChannelValue('alpha', state.alpha);
  const api = useZag(module, {
    id: machineId,
    inline: true,
    format: hsl ? 'hsla' : 'hsba',
    value: areaColor,
    disabled: effectiveDisabled,
    readOnly,
    onValueChange: (detail) => {
      const next = detail.value.toFormat(hsl ? 'hsla' : 'hsba');
      change(
        colorFromChannels(
          hsl ? 'hsl' : 'hsb',
          [
            next.getChannelValue('hue'),
            next.getChannelValue('saturation'),
            next.getChannelValue(hsl ? 'lightness' : 'brightness'),
          ],
          next.getChannelValue('alpha'),
        ),
      );
    },
  });
  useEffect(() => {
    if (root.current) setEyeAvailable(supportsColorEyeDropper(root.current));
    const dispose = surface.current ? mountMaterialRuntime(surface.current) : undefined;
    return () => {
      dispose?.();
      eyeRequest.current?.abort();
      cancelGamutHold.current?.();
    };
  }, []);
  useNativeForm(
    input,
    () => {
      if (value === undefined) setLocalValue(initial.current);
      releaseGamutHold();
      setRevision((revision) => revision + 1);
    },
    setFieldsetDisabled,
  );
  useClientLayoutEffect(() => {
    input.current?.setCustomValidity(
      effectiveDisabled || readOnly
        ? ''
        : error || invalid || (currentValue && !parsed) || (required && !parsed)
          ? error || text.invalid
          : '',
    );
  });
  const slider = (
    key: keyof LabColorPickerMessages,
    channelValue: number,
    max: number,
    step: number,
    gradient: string,
    commit: (value: number) => void,
  ) => (
    <div className="lab-color-slider" key={key}>
      <span className="lab-color-slider-label">{text[key]}</span>
      <div className="lab-color-slider-row">
        <input
          className="lab-color-range"
          type="range"
          aria-label={text[key]}
          min={0}
          max={max}
          step={step}
          value={clamp(channelValue, 0, max)}
          disabled={blocked}
          style={{ '--_color-gradient': gradient, '--_color-value': state.css } as CSSProperties}
          onChange={(event) => commit(event.currentTarget.valueAsNumber)}
        />
        <NumberField
          revision={revision}
          value={channelValue}
          max={max}
          step={step}
          label={`${text[key]} ${currentFormat.toUpperCase()}`}
          disabled={effectiveDisabled}
          readOnly={readOnly}
          onCommit={commit}
        />
      </div>
    </div>
  );
  const channels = colorChannels(state, currentFormat);
  return (
    <fieldset
      ref={root}
      id={id}
      className={className}
      style={style}
      data-lab-color-picker=""
      aria-label={label || text.title}
    >
      <span
        ref={surface}
        className="lab-color-surface lab-material lab-material--elevated"
        aria-hidden="true"
      />
      <input
        ref={input}
        className="lab-color-validation"
        tabIndex={-1}
        aria-hidden="true"
        aria-label={label || text.title}
        name={parsed ? name : undefined}
        form={form}
        value={parsed?.css ?? ''}
        readOnly={readOnly}
        disabled={effectiveDisabled}
        onChange={() => {}}
        onFocus={() =>
          root.current?.querySelector<HTMLElement>('.lab-color-fields .lab-color-field')?.focus()
        }
      />
      <header className="lab-color-header">
        <button
          className="lab-color-icon lab-color-eye"
          type="button"
          aria-label={text.eyedrop}
          title={eyeAvailable ? text.eyedrop : text.eyedropUnavailable}
          disabled={blocked || !eyeAvailable}
          onClick={async () => {
            eyeRequest.current?.abort();
            eyeRequest.current = new AbortController();
            try {
              if (root.current)
                change(await pickScreenColor(root.current, eyeRequest.current.signal));
            } catch {
              setNotice(text.eyedropUnavailable);
            }
          }}
        />
        <h3 className="lab-color-title">{label || text.title}</h3>
        {onClose ? (
          <button
            className="lab-color-icon lab-color-close"
            type="button"
            aria-label={text.close}
            onClick={onClose}
          />
        ) : (
          <span />
        )}
      </header>
      <SegmentedControl
        value={currentView}
        items={colorViews.map((value) => ({ value, label: text[value] }))}
        disabled={effectiveDisabled}
        label={text.title}
        onValueChange={(next) => {
          if (view === undefined) setLocalView(next as LabColorView);
          onViewChange?.(next as LabColorView);
        }}
      />
      {currentView === 'grid' && (
        <fieldset className="lab-color-grid" aria-label={text.grid}>
          {colorPickerProfile.palette.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className="lab-color-swatch"
              style={{ '--_color-swatch': swatch } as CSSProperties}
              aria-label={swatch}
              aria-pressed={colorHex(state, false).toLowerCase() === swatch}
              disabled={blocked}
              onClick={() => change(colorAlphaChange(requireColor(swatch), state.alpha))}
            />
          ))}
        </fieldset>
      )}
      {currentView === 'spectrum' &&
        (currentFormat === 'lch' ? (
          <div className="lab-color-planes">
            {(['lightness', 'hue'] as const).map((plane) => (
              <ColorPlane
                key={plane}
                state={state}
                plane={plane}
                disabled={effectiveDisabled}
                readOnly={readOnly}
                text={text}
                showP3={showP3}
                showRec2020={showRec2020}
                change={change}
              />
            ))}
          </div>
        ) : (
          <div {...api.getAreaProps()} className="lab-color-area">
            <div {...api.getAreaBackgroundProps()} className="lab-color-area-bg" />
            <div
              {...api.getAreaThumbProps()}
              className="lab-color-thumb"
              aria-readonly={readOnly || undefined}
              aria-label={`${text.saturation} / ${currentFormat === 'hsl' ? text.lightness : text.brightness}`}
            />
          </div>
        ))}
      <div className="lab-color-sliders">
        {currentView === 'sliders'
          ? channels.map((channel) =>
              slider(
                channel.key,
                channel.value,
                channel.max,
                channel.step,
                colorChannelGradient(state, currentFormat, channel.index),
                (number) => change(colorChannelChange(state, currentFormat, channel.index, number)),
              ),
            )
          : currentView === 'spectrum'
            ? slider(
                'hue',
                currentFormat === 'lch' ? state.lch[2] : state.hsb[0],
                360,
                1,
                colorChannelGradient(
                  state,
                  currentFormat === 'lch' ? 'lch' : 'hsb',
                  currentFormat === 'lch' ? 2 : 0,
                ),
                (number) =>
                  change(
                    colorChannelChange(
                      state,
                      currentFormat === 'lch' ? 'lch' : 'hsb',
                      currentFormat === 'lch' ? 2 : 0,
                      number,
                    ),
                  ),
              )
            : null}
        {slider('alpha', state.alpha * 100, 100, 1, colorAlphaGradient(state), (number) =>
          change(colorAlphaChange(state, number / 100)),
        )}
      </div>
      <div className="lab-color-fields">
        <select
          className="lab-color-model"
          aria-label={text.model}
          value={currentFormat}
          disabled={effectiveDisabled}
          onChange={(event) => {
            const next = event.currentTarget.value as LabColorFormat;
            if (format === undefined) setLocalFormat(next);
            onFormatChange?.(next);
          }}
        >
          {colorFormats.map((format) => (
            <option key={format} value={format}>
              {format.toUpperCase()}
            </option>
          ))}
        </select>
        {currentFormat === 'hex' || currentFormat === 'lch' ? (
          <CssField
            value={cssDraft}
            label={currentFormat.toUpperCase()}
            disabled={effectiveDisabled}
            readOnly={readOnly}
            errorId={visibleError ? errorId : undefined}
            onDraft={(draft) => setCssEdit({ ...cssEdit, draft })}
            onCommit={commitCss}
          />
        ) : (
          channels.map((channel) => (
            <label key={channel.key} htmlFor={`${machineId}:field:${channel.key}`}>
              {text[channel.key]}
              <NumberField
                revision={revision}
                id={`${machineId}:field:${channel.key}`}
                value={channel.value}
                max={channel.max}
                step={channel.step}
                label={text[channel.key]}
                disabled={effectiveDisabled}
                readOnly={readOnly}
                onCommit={(number) =>
                  change(colorChannelChange(state, currentFormat, channel.index, number))
                }
              />
            </label>
          ))
        )}
      </div>
      {currentFormat === 'lch' && (
        <div className="lab-color-gamuts">
          <Switch checked={showP3} onCheckedChange={setShowP3} disabled={effectiveDisabled}>
            {text.p3}
          </Switch>
          <Switch
            checked={showRec2020}
            onCheckedChange={setShowRec2020}
            disabled={effectiveDisabled}
          >
            {text.rec2020}
          </Switch>
        </div>
      )}
      {(gamutWarning || reserveGamut) && (
        <output
          className="lab-color-message"
          aria-hidden={gamutWarning ? undefined : true}
          style={gamutWarning ? undefined : { visibility: 'hidden' }}
        >
          {text.outsideSrgb}
        </output>
      )}
      {!preview && notice && <output className="lab-color-message">{notice}</output>}
      {(visibleError || invalid || (currentValue && !parsed)) && (
        <p id={errorId} className="lab-color-message lab-color-error" role="alert">
          {visibleError || text.invalid}
        </p>
      )}
    </fieldset>
  );
}
