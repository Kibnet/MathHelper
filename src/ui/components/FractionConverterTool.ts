/**
 * Инструмент конвертации дробей
 * Плавающая панель для преобразования дробей в различные формы
 */
import { FloatingPanel, FloatingPanelOptions } from './FloatingPanel.js';
import {
  convertMixedFraction,
  formatSimplifiedFraction,
  formatMixedNumber,
  formatDecimal,
  FractionError,
  type FractionResult
} from '../../utils/fractions.js';

export class FractionConverterTool extends FloatingPanel {
  private wholeInput!: HTMLInputElement;
  private numeratorInput!: HTMLInputElement;
  private denominatorInput!: HTMLInputElement;
  private resultElement!: HTMLElement;
  private errorElement!: HTMLElement;

  constructor(options?: Partial<FloatingPanelOptions>) {
    super({
      title: '➗ Конвертер дробей',
      width: 380,
      ...options
    });
    
    this.initContent();
  }

  /**
   * Инициализирует содержимое панели
   */
  protected initContent(): void {
    const content = document.createElement('div');
    content.className = 'fraction-tool';
    content.innerHTML = `
      <div class="tool-input-group">
        <label>Дробь (смешанная или обычная):</label>
        <div class="fraction-visual-input">
          <input 
            type="text" 
            id="fractionWhole" 
            placeholder="Целая"
            autocomplete="off"
            inputmode="numeric"
            class="fraction-whole"
          >
          <div class="fraction-vertical">
            <input 
              type="text" 
              id="fractionNumerator" 
              placeholder="Числитель"
              autocomplete="off"
              inputmode="numeric"
              class="fraction-numerator"
            >
            <div class="fraction-line"></div>
            <input 
              type="text" 
              id="fractionDenominator" 
              placeholder="Знаменатель"
              autocomplete="off"
              inputmode="numeric"
              class="fraction-denominator"
            >
          </div>
        </div>
        <button type="button" class="tool-calculate-btn fraction-convert-btn">Конвертировать</button>
        <div class="tool-hint">Целую часть можно не заполнять</div>
      </div>
      <div class="tool-error"></div>
      <div class="tool-result"></div>
    `;

    this.setContent(content);

    // Сохраняем ссылки на элементы
    this.wholeInput = this.contentElement.querySelector('#fractionWhole')!;
    this.numeratorInput = this.contentElement.querySelector('#fractionNumerator')!;
    this.denominatorInput = this.contentElement.querySelector('#fractionDenominator')!;
    this.resultElement = this.contentElement.querySelector('.tool-result')!;
    this.errorElement = this.contentElement.querySelector('.tool-error')!;

    // Обработчики
    const calculateBtn = this.contentElement.querySelector('.tool-calculate-btn')!;
    calculateBtn.addEventListener('click', () => this.calculate());
    
    const handleEnter = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        this.calculate();
      }
    };
    
    this.wholeInput.addEventListener('keypress', handleEnter);
    this.numeratorInput.addEventListener('keypress', handleEnter);
    this.denominatorInput.addEventListener('keypress', handleEnter);
  }

  /**
   * Выполняет конвертацию введённой дроби
   */
  private calculate(): void {
    const wholeStr = this.wholeInput.value.trim();
    const numStr = this.numeratorInput.value.trim();
    const denStr = this.denominatorInput.value.trim();
    
    // Очищаем предыдущие результаты
    this.errorElement.textContent = '';
    this.errorElement.classList.remove('visible');
    this.resultElement.innerHTML = '';

    if (!numStr || !denStr) {
      this.showError('Введите числитель и знаменатель');
      return;
    }

    const whole = wholeStr ? Number(wholeStr) : 0;
    const numerator = Number(numStr);
    const denominator = Number(denStr);
    
    if ((wholeStr && isNaN(whole)) || isNaN(numerator) || isNaN(denominator)) {
      this.showError('Некорректные числа');
      return;
    }

    try {
      const result = convertMixedFraction(whole, numerator, denominator);
      this.showResult(result, whole !== 0);
    } catch (error) {
      if (error instanceof FractionError) {
        this.showError(error.message);
      } else {
        this.showError('Произошла ошибка');
      }
    }
  }

  /**
   * Показывает ошибку
   */
  private showError(message: string): void {
    this.errorElement.textContent = message;
    this.errorElement.classList.add('visible');
  }

  /**
   * Показывает результат конвертации
   */
  private showResult(result: FractionResult, hadWholePart: boolean = false): void {
    const decimalStr = formatDecimal(result.decimal, result.isRepeating);
    const simplifiedStr = formatSimplifiedFraction(result.simplified);
    
    let html = `
      <div class="result-section">
        <div class="result-label">Десятичная дробь:</div>
        <div class="result-value result-decimal">${decimalStr}</div>
      </div>
      <div class="result-section">
        <div class="result-label">${hadWholePart ? 'Неправильная дробь:' : 'Сокращённая дробь:'}</div>
        <div class="result-value result-simplified">${simplifiedStr}</div>
      </div>
    `;

    // Смешанное число (если применимо)
    if (result.mixed) {
      const mixedStr = formatMixedNumber(result.mixed);
      html += `
        <div class="result-section">
          <div class="result-label">Смешанное число:</div>
          <div class="result-value result-mixed">${mixedStr}</div>
        </div>
      `;
    }

    // Информация о периодичности
    if (result.isRepeating) {
      html += `
        <div class="result-note">
          ℹ️ Дробь является периодической
        </div>
      `;
    }

    this.resultElement.innerHTML = html;
  }
}
