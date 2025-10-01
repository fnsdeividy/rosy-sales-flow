import { materialsApi } from './production';

// Interface para custos fixos (baseada no FinancialTab)
export interface FixedCost {
  id: string;
  name: string;
  description: string;
  amount: number;
  frequency: 'monthly' | 'daily' | 'yearly';
  category: 'overhead' | 'labor' | 'utilities' | 'rent' | 'other';
  isActive: boolean;
}

// Interface para cálculo de overhead
export interface OverheadCalculation {
  totalMonthlyFixedCosts: number;
  totalDailyFixedCosts: number;
  totalHourlyFixedCosts: number;
  overheadPerUnit: number;
  estimatedProductionHours: number;
  estimatedUnitsPerHour: number;
}

// Interface para cálculo de embalagem
export interface PackagingCalculation {
  materialsCost: number;
  packagingPercentage: number;
  packagingCostPerUnit: number;
  materialBreakdown: {
    materialName: string;
    cost: number;
    percentage: number;
  }[];
}

export class CostCalculationService {

  /**
   * Calcula o overhead fabril por unidade baseado nos custos fixos
   */
  static calculateOverheadPerUnit(
    fixedCosts: FixedCost[],
    estimatedProductionHours: number = 8, // horas de produção por dia
    estimatedUnitsPerHour: number = 10 // unidades produzidas por hora
  ): OverheadCalculation {
    const activeCosts = fixedCosts.filter(cost => cost.isActive);

    // Converter todos os custos para valor mensal
    const totalMonthlyFixedCosts = activeCosts.reduce((total, cost) => {
      switch (cost.frequency) {
        case 'daily':
          return total + (cost.amount * 30);
        case 'monthly':
          return total + cost.amount;
        case 'yearly':
          return total + (cost.amount / 12);
        default:
          return total;
      }
    }, 0);

    const totalDailyFixedCosts = totalMonthlyFixedCosts / 30;
    const totalHourlyFixedCosts = totalDailyFixedCosts / estimatedProductionHours;

    // Calcular overhead por unidade
    const overheadPerUnit = totalHourlyFixedCosts / estimatedUnitsPerHour;

    return {
      totalMonthlyFixedCosts,
      totalDailyFixedCosts,
      totalHourlyFixedCosts,
      overheadPerUnit,
      estimatedProductionHours,
      estimatedUnitsPerHour
    };
  }

  /**
   * Calcula o custo de embalagem baseado no custo das matérias-primas
   */
  static async calculatePackagingCost(
    productId: string,
    outputQuantity: number = 1,
    packagingPercentage: number = 5 // 5% do custo das matérias-primas por padrão
  ): Promise<PackagingCalculation> {
    try {
      // Buscar receita do produto
      const bomResponse = await materialsApi.getProductBom(productId);
      const bomItems = bomResponse.data || [];

      let totalMaterialsCost = 0;
      const materialBreakdown: { materialName: string; cost: number; percentage: number }[] = [];

      // Calcular custo de cada material
      for (const bomItem of bomItems) {
        try {
          // Buscar lotes do material para obter custo atual
          const batchesResponse = await materialsApi.getMaterialBatches(bomItem.materialId);
          const batches = batchesResponse.data || [];

          if (batches.length > 0) {
            // Usar custo médio ponderado dos lotes disponíveis
            const availableBatches = batches.filter(batch => batch.status === 'available');

            if (availableBatches.length > 0) {
              const totalValue = availableBatches.reduce((sum, batch) => sum + (batch.qty * batch.unitCost), 0);
              const totalQty = availableBatches.reduce((sum, batch) => sum + batch.qty, 0);
              const avgUnitCost = totalQty > 0 ? totalValue / totalQty : 0;

              const materialCost = bomItem.qty * outputQuantity * avgUnitCost;
              totalMaterialsCost += materialCost;

              materialBreakdown.push({
                materialName: bomItem.material?.name || `Material ${bomItem.materialId}`,
                cost: materialCost,
                percentage: 0 // Será calculado depois
              });
            }
          }
        } catch (error) {
          console.warn(`Erro ao buscar custo do material ${bomItem.materialId}:`, error);
        }
      }

      // Calcular percentuais
      materialBreakdown.forEach(item => {
        item.percentage = totalMaterialsCost > 0 ? (item.cost / totalMaterialsCost) * 100 : 0;
      });

      const packagingCostPerUnit = (totalMaterialsCost * packagingPercentage / 100) / outputQuantity;

      return {
        materialsCost: totalMaterialsCost,
        packagingPercentage,
        packagingCostPerUnit,
        materialBreakdown
      };
    } catch (error) {
      console.error('Erro ao calcular custo de embalagem:', error);
      return {
        materialsCost: 0,
        packagingPercentage,
        packagingCostPerUnit: 0,
        materialBreakdown: []
      };
    }
  }

  /**
   * Calcula custos completos para uma ordem de produção
   */
  static async calculateProductionCosts(
    productId: string,
    outputQuantity: number,
    fixedCosts: FixedCost[],
    options: {
      estimatedProductionHours?: number;
      estimatedUnitsPerHour?: number;
      packagingPercentage?: number;
    } = {}
  ) {
    const {
      estimatedProductionHours = 8,
      estimatedUnitsPerHour = 10,
      packagingPercentage = 5
    } = options;

    // Calcular overhead
    const overheadCalc = this.calculateOverheadPerUnit(
      fixedCosts,
      estimatedProductionHours,
      estimatedUnitsPerHour
    );

    // Calcular embalagem
    const packagingCalc = await this.calculatePackagingCost(
      productId,
      outputQuantity,
      packagingPercentage
    );

    return {
      overhead: overheadCalc,
      packaging: packagingCalc,
      totalOverheadCost: overheadCalc.overheadPerUnit * outputQuantity,
      totalPackagingCost: packagingCalc.packagingCostPerUnit * outputQuantity,
      totalAdditionalCosts: (overheadCalc.overheadPerUnit + packagingCalc.packagingCostPerUnit) * outputQuantity
    };
  }

  /**
   * Estima capacidade de produção baseada em dados históricos
   */
  static estimateProductionCapacity(
    historicalData?: {
      averageProductionTime: number; // minutos por unidade
      dailyWorkingHours: number;
    }
  ) {
    const defaultData = {
      averageProductionTime: 6, // 6 minutos por unidade (10 unidades/hora)
      dailyWorkingHours: 8
    };

    const data = historicalData || defaultData;
    const unitsPerHour = 60 / data.averageProductionTime;
    const unitsPerDay = unitsPerHour * data.dailyWorkingHours;

    return {
      unitsPerHour,
      unitsPerDay,
      minutesPerUnit: data.averageProductionTime,
      hoursPerDay: data.dailyWorkingHours
    };
  }

  /**
   * Sugere ajustes de preços baseado nos custos calculados
   */
  static suggestPricing(
    materialsCost: number,
    overheadCost: number,
    packagingCost: number,
    targetMargin: number = 30 // 30% de margem por padrão
  ) {
    const totalCost = materialsCost + overheadCost + packagingCost;
    const suggestedPrice = totalCost * (1 + targetMargin / 100);
    const profitPerUnit = suggestedPrice - totalCost;

    return {
      totalCost,
      suggestedPrice,
      profitPerUnit,
      marginPercentage: targetMargin,
      costBreakdown: {
        materials: materialsCost,
        overhead: overheadCost,
        packaging: packagingCost
      },
      costPercentages: {
        materials: totalCost > 0 ? (materialsCost / totalCost) * 100 : 0,
        overhead: totalCost > 0 ? (overheadCost / totalCost) * 100 : 0,
        packaging: totalCost > 0 ? (packagingCost / totalCost) * 100 : 0
      }
    };
  }
}

// Função utilitária para buscar custos fixos (simulação - em produção viria da API)
export const getFixedCosts = (): FixedCost[] => {
  // Esta função deveria buscar os dados da API
  // Por enquanto, retorna dados simulados baseados no FinancialTab
  return [
    {
      id: '1',
      name: 'Aluguel da Fábrica',
      description: 'Aluguel mensal do espaço de produção',
      amount: 2500.00,
      frequency: 'monthly',
      category: 'rent',
      isActive: true
    },
    {
      id: '2',
      name: 'Energia Elétrica',
      description: 'Conta de luz da produção',
      amount: 800.00,
      frequency: 'monthly',
      category: 'utilities',
      isActive: true
    },
    {
      id: '3',
      name: 'Salário Operador',
      description: 'Salário do operador de produção',
      amount: 2200.00,
      frequency: 'monthly',
      category: 'labor',
      isActive: true
    },
    {
      id: '4',
      name: 'Manutenção Equipamentos',
      description: 'Manutenção mensal dos equipamentos',
      amount: 300.00,
      frequency: 'monthly',
      category: 'overhead',
      isActive: true
    }
  ];
};
