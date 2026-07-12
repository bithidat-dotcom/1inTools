import React, { useState, useEffect } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { useAppStore } from '../store';

type UnitType = 'length' | 'weight' | 'temperature';

const units = {
  length: ['Meters', 'Kilometers', 'Centimeters', 'Miles', 'Yards', 'Feet', 'Inches'],
  weight: ['Kilograms', 'Grams', 'Milligrams', 'Pounds', 'Ounces'],
  temperature: ['Celsius', 'Fahrenheit', 'Kelvin']
};

export default function UnitConverter() {
  const [type, setType] = useState<UnitType>('length');
  const [fromUnit, setFromUnit] = useState(units.length[0]);
  const [toUnit, setToUnit] = useState(units.length[1]);
  const [value, setValue] = useState<string>('1');
  const [result, setResult] = useState<string>('');
  
  const { incrementStat } = useAppStore();

  useEffect(() => {
    // Reset selections when type changes
    setFromUnit(units[type][0]);
    setToUnit(units[type][1]);
  }, [type]);

  useEffect(() => {
    convert();
  }, [value, fromUnit, toUnit, type]);

  const convert = () => {
    const num = parseFloat(value);
    if (isNaN(num)) {
      setResult('');
      return;
    }

    let base = 0; // Convert to base unit first (meter, kg, celsius)
    
    if (type === 'length') {
      switch(fromUnit) {
        case 'Meters': base = num; break;
        case 'Kilometers': base = num * 1000; break;
        case 'Centimeters': base = num * 0.01; break;
        case 'Miles': base = num * 1609.34; break;
        case 'Yards': base = num * 0.9144; break;
        case 'Feet': base = num * 0.3048; break;
        case 'Inches': base = num * 0.0254; break;
      }
      
      let final = 0;
      switch(toUnit) {
        case 'Meters': final = base; break;
        case 'Kilometers': final = base / 1000; break;
        case 'Centimeters': final = base / 0.01; break;
        case 'Miles': final = base / 1609.34; break;
        case 'Yards': final = base / 0.9144; break;
        case 'Feet': final = base / 0.3048; break;
        case 'Inches': final = base / 0.0254; break;
      }
      setResult(final.toFixed(4).replace(/\.?0+$/, ''));
    } 
    else if (type === 'weight') {
      switch(fromUnit) {
        case 'Kilograms': base = num; break;
        case 'Grams': base = num * 0.001; break;
        case 'Milligrams': base = num * 0.000001; break;
        case 'Pounds': base = num * 0.453592; break;
        case 'Ounces': base = num * 0.0283495; break;
      }

      let final = 0;
      switch(toUnit) {
        case 'Kilograms': final = base; break;
        case 'Grams': final = base / 0.001; break;
        case 'Milligrams': final = base / 0.000001; break;
        case 'Pounds': final = base / 0.453592; break;
        case 'Ounces': final = base / 0.0283495; break;
      }
      setResult(final.toFixed(4).replace(/\.?0+$/, ''));
    }
    else if (type === 'temperature') {
      if (fromUnit === toUnit) {
        setResult(num.toFixed(2));
        return;
      }
      
      let c = 0;
      if (fromUnit === 'Celsius') c = num;
      else if (fromUnit === 'Fahrenheit') c = (num - 32) * 5/9;
      else if (fromUnit === 'Kelvin') c = num - 273.15;
      
      let final = 0;
      if (toUnit === 'Celsius') final = c;
      else if (toUnit === 'Fahrenheit') final = (c * 9/5) + 32;
      else if (toUnit === 'Kelvin') final = c + 273.15;
      
      setResult(final.toFixed(2));
    }
    
    // We only want to increment the stat if it's a manual action or significant interaction,
    // since it updates on every keystroke, maybe debounce or just let it increment? 
    // Just increment when they click the swap button or change unit.
  };

  const swap = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
    incrementStat('unitConversions');
  };

  const handleUnitChange = (setFn: React.Dispatch<React.SetStateAction<string>>, val: string) => {
    setFn(val);
    incrementStat('unitConversions');
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <div className="w-16 h-16 bg-[#77F81E]/10 rounded-full flex items-center justify-center mb-4">
        <ArrowRightLeft className="w-8 h-8 text-[#77F81E]" />
      </div>
      <h2 className="text-2xl font-bold text-[#272B25] mb-2">Unit Converter</h2>
      <p className="text-gray-500 mb-8 text-center">Quickly convert between lengths, weights, and temperatures.</p>
      
      <div className="w-full flex justify-center gap-2 mb-8 bg-gray-50 p-1 rounded-lg">
        {(['length', 'weight', 'temperature'] as UnitType[]).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`capitalize px-4 py-2 rounded-md font-medium text-sm transition-colors ${type === t ? 'bg-white shadow-sm text-[#272B25]' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="w-full flex flex-col md:flex-row items-center gap-4">
        <div className="flex-1 w-full bg-gray-50 p-4 rounded-xl border border-gray-200">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">From</label>
          <select 
            value={fromUnit} 
            onChange={(e) => handleUnitChange(setFromUnit, e.target.value)}
            className="w-full bg-transparent text-[#272B25] font-medium mb-3 focus:outline-none"
          >
            {units[type].map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <input 
            type="number" 
            value={value}
            onChange={(e) => { setValue(e.target.value); }}
            className="w-full text-3xl font-bold bg-transparent text-[#272B25] focus:outline-none"
            placeholder="0"
          />
        </div>

        <button 
          onClick={swap}
          className="p-3 bg-[#77F81E] rounded-full text-[#272B25] hover:bg-[#68e019] transition-transform active:scale-95 flex-shrink-0"
        >
          <ArrowRightLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 w-full bg-gray-50 p-4 rounded-xl border border-gray-200">
          <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">To</label>
          <select 
            value={toUnit} 
            onChange={(e) => handleUnitChange(setToUnit, e.target.value)}
            className="w-full bg-transparent text-[#272B25] font-medium mb-3 focus:outline-none"
          >
            {units[type].map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <div className="w-full text-3xl font-bold text-[#272B25] overflow-hidden text-ellipsis whitespace-nowrap">
            {result || '0'}
          </div>
        </div>
      </div>
    </div>
  );
}
