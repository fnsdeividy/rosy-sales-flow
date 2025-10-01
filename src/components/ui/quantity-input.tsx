import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuantityInputProps {
  value: string | number;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  showButtons?: boolean;
  quickValues?: number[];
  unit?: string;
  id?: string;
  name?: string;
}

export function QuantityInput({
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  precision = 3,
  placeholder = "0",
  disabled = false,
  className,
  showButtons = true,
  quickValues = [1, 5, 10, 25, 50, 100],
  unit,
  id,
  name
}: QuantityInputProps) {
  const [inputValue, setInputValue] = useState(String(value));
  const [showQuickValues, setShowQuickValues] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(String(value));
  }, [value]);

  // Detectar se é um valor decimal para ajustar o step automaticamente
  const getSmartStep = () => {
    const numValue = parseFloat(inputValue);
    if (numValue === 0) return step;

    // Para valores pequenos (< 1), usar step menor
    if (numValue < 1) return 0.1;
    // Para valores médios (1-10), usar step padrão
    if (numValue < 10) return step;
    // Para valores grandes (10-100), usar step maior
    if (numValue < 100) return step * 5;
    // Para valores muito grandes (>100), usar step ainda maior
    return step * 10;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
  };

  const handleBlur = () => {
    const numValue = parseFloat(inputValue);
    if (!isNaN(numValue)) {
      const clampedValue = Math.max(min, max ? Math.min(max, numValue) : numValue);
      const formattedValue = clampedValue.toFixed(precision).replace(/\.?0+$/, '');
      setInputValue(formattedValue);
      onChange(formattedValue);
    }
    setShowQuickValues(false);
  };

  const handleFocus = () => {
    setShowQuickValues(true);
    inputRef.current?.select();
  };

  const adjustValue = (adjustment: number) => {
    const currentValue = parseFloat(inputValue) || 0;
    const smartStep = getSmartStep();
    const newValue = Math.max(min, currentValue + (adjustment * smartStep));
    const clampedValue = max ? Math.min(max, newValue) : newValue;
    const formattedValue = clampedValue.toFixed(precision).replace(/\.?0+$/, '');

    setInputValue(formattedValue);
    onChange(formattedValue);
  };

  const setQuickValue = (quickValue: number) => {
    const formattedValue = quickValue.toFixed(precision).replace(/\.?0+$/, '');
    setInputValue(formattedValue);
    onChange(formattedValue);
    setShowQuickValues(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        adjustValue(1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        adjustValue(-1);
        break;
      case 'PageUp':
        e.preventDefault();
        adjustValue(10);
        break;
      case 'PageDown':
        e.preventDefault();
        adjustValue(-10);
        break;
      case 'Escape':
        setShowQuickValues(false);
        inputRef.current?.blur();
        break;
      case 'Enter':
        handleBlur();
        break;
    }
  };

  // Fechar quick values quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowQuickValues(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <div className="flex items-center">
        {showButtons && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 w-10 rounded-r-none border-r-0"
            onClick={() => adjustValue(-1)}
            disabled={disabled || parseFloat(inputValue) <= min}
          >
            <Minus className="h-4 w-4" />
          </Button>
        )}

        <div className="relative flex-1">
          <Input
            ref={inputRef}
            id={id}
            name={name}
            type="number"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              "text-center",
              showButtons && "rounded-none",
              unit && "pr-12"
            )}
            step={getSmartStep()}
            min={min}
            max={max}
          />

          {unit && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
              {unit}
            </div>
          )}
        </div>

        {showButtons && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 w-10 rounded-l-none border-l-0"
            onClick={() => adjustValue(1)}
            disabled={disabled || (max !== undefined && parseFloat(inputValue) >= max)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Quick Values Dropdown */}
      {showQuickValues && quickValues.length > 0 && !disabled && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-gray-200 rounded-md shadow-lg">
          <div className="p-2">
            <div className="text-xs text-muted-foreground mb-2">Valores rápidos:</div>
            <div className="grid grid-cols-3 gap-1">
              {quickValues.map((quickValue) => (
                <Button
                  key={quickValue}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setQuickValue(quickValue)}
                >
                  {quickValue}{unit && ` ${unit}`}
                </Button>
              ))}
            </div>
          </div>

          <div className="border-t px-2 py-1 bg-gray-50 text-xs text-muted-foreground">
            <div>💡 Dicas:</div>
            <div>• ↑↓ para ajustar • PageUp/Down para +10/-10</div>
            <div>• Enter para confirmar • Esc para fechar</div>
          </div>
        </div>
      )}
    </div>
  );
}

// Variações pré-configuradas para diferentes contextos
export function ProductQuantityInput(props: Omit<QuantityInputProps, 'quickValues' | 'unit' | 'step' | 'precision'>) {
  return (
    <QuantityInput
      {...props}
      quickValues={[1, 2, 5, 10, 20, 50]}
      unit="un"
      step={1}
      precision={0}
    />
  );
}

export function WeightQuantityInput(props: Omit<QuantityInputProps, 'quickValues' | 'unit' | 'step' | 'precision'>) {
  return (
    <QuantityInput
      {...props}
      quickValues={[0.1, 0.5, 1, 2.5, 5, 10]}
      unit="kg"
      step={0.1}
      precision={3}
    />
  );
}

export function VolumeQuantityInput(props: Omit<QuantityInputProps, 'quickValues' | 'unit' | 'step' | 'precision'>) {
  return (
    <QuantityInput
      {...props}
      quickValues={[0.1, 0.5, 1, 2, 5, 10]}
      unit="L"
      step={0.1}
      precision={3}
    />
  );
}

export function MoneyQuantityInput(props: Omit<QuantityInputProps, 'quickValues' | 'unit' | 'step' | 'precision'>) {
  return (
    <QuantityInput
      {...props}
      quickValues={[1, 5, 10, 25, 50, 100]}
      unit="R$"
      step={0.01}
      precision={2}
    />
  );
}
