import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, AlertTriangle, PackagePlus, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MaterialForm } from './MaterialForm';
import { MaterialBatchForm } from './MaterialBatchForm';
import { BomManagement } from './BomManagement';
import { materialsApi, Material, MaterialBatch } from '@/services/production';
import { useToast } from '@/hooks/use-toast';
import { safeToFixed } from '@/lib/number-utils';
import { isSeedDataId } from '@/lib/uuid-utils';

export function MaterialsTab() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [materialBatches, setMaterialBatches] = useState<MaterialBatch[]>([]);
  const [lowStockMaterials, setLowStockMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [batchDialogOpen, setBatchDialogOpen] = useState(false);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [returnToDetails, setReturnToDetails] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadMaterials();
    loadLowStockMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      const response = await materialsApi.getAllMaterials();
      setMaterials(response.data);
    } catch (error) {
      console.error('Error loading materials:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar matérias-primas',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadLowStockMaterials = async () => {
    try {
      const response = await materialsApi.getLowStockMaterials();
      setLowStockMaterials(response.data);
    } catch (error) {
      console.error('Error loading low stock materials:', error);
    }
  };

  const loadMaterialBatches = async (materialId: string) => {
    try {
      const response = await materialsApi.getMaterialBatches(materialId);
      setMaterialBatches(response.data);
    } catch (error) {
      console.error('Error loading material batches:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao carregar lotes do material',
        variant: 'destructive',
      });
    }
  };

  const handleMaterialSave = async (data: any) => {
    try {
      if (editingMaterial) {
        // Para edição, atualizar o material
        await materialsApi.updateMaterial(editingMaterial.id, data.material || data);

        // Se tiver dados de lote, criar o lote
        if (data.batch) {
          try {
            const batchWithMaterialId = {
              ...data.batch,
              materialId: editingMaterial.id
            };
            await materialsApi.createBatch(batchWithMaterialId);
            toast({
              title: 'Sucesso',
              description: 'Material atualizado e lote adicionado com sucesso',
            });
          } catch (batchError) {
            console.error('Error creating batch during edit:', batchError);
            toast({
              title: 'Aviso',
              description: 'Material atualizado, mas erro ao criar lote',
              variant: 'destructive',
            });
          }
        } else {
          toast({
            title: 'Sucesso',
            description: 'Material atualizado com sucesso',
          });
        }
      } else {
        // Para criação, criar material e lote inicial se fornecido
        const materialResponse = await materialsApi.createMaterial(data.material || data);

        // Se tiver dados de lote inicial, criar o lote
        if (data.batch && materialResponse.data?.id) {
          try {
            // Adicionar o materialId ao lote
            const batchWithMaterialId = {
              ...data.batch,
              materialId: materialResponse.data.id
            };
            await materialsApi.createBatch(batchWithMaterialId);
            toast({
              title: 'Sucesso',
              description: 'Material e lote inicial criados com sucesso',
            });
          } catch (batchError) {
            console.error('Error creating initial batch:', batchError);
            toast({
              title: 'Aviso',
              description: 'Material criado, mas erro ao criar lote inicial',
              variant: 'destructive',
            });
          }
        } else {
          toast({
            title: 'Sucesso',
            description: 'Material criado com sucesso',
          });
        }
      }
      setDialogOpen(false);
      setEditingMaterial(null);
      loadMaterials();
      loadLowStockMaterials();
    } catch (error) {
      console.error('Error saving material:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao salvar material',
        variant: 'destructive',
      });
    }
  };

  const handleMaterialDelete = async (id: string) => {
    // Verificar se é um material de seed
    if (isSeedDataId(id)) {
      const confirmMessage = `⚠️ ATENÇÃO: Este é um material de dados iniciais (seed).\n\nMateriais de seed podem ter restrições especiais no backend e podem ser mais difíceis de excluir.\n\nTem certeza que deseja tentar excluir este material?`;

      if (!confirm(confirmMessage)) return;
    }

    // Primeiro, verificar se o material tem lotes
    try {
      const batchesResponse = await materialsApi.getMaterialBatches(id);
      const batches = batchesResponse.data;

      if (batches && batches.length > 0) {
        const totalStock = batches.reduce((total, batch) => total + batch.qty, 0);
        const materialType = isSeedDataId(id) ? ' (dados de seed)' : '';

        alert(`Este material${materialType} possui ${batches.length} lote(s) com ${totalStock.toFixed(3)} unidades em estoque.\n\nPara excluir este material, você precisa primeiro remover todos os lotes. Use o botão "Ver detalhes" (ícone de olho) para gerenciar os lotes.`);
        return;
      }
    } catch (error) {
      console.error('Error checking material batches:', error);
    }

    // Se não há lotes ou erro ao verificar, prosseguir com confirmação normal
    const materialType = isSeedDataId(id) ? ' de dados de seed' : '';
    if (!confirm(`Tem certeza que deseja excluir este material${materialType}?`)) return;

    try {
      await materialsApi.deleteMaterial(id);
      toast({
        title: 'Sucesso',
        description: 'Material excluído com sucesso',
      });
      loadMaterials();
      loadLowStockMaterials();
    } catch (error: any) {
      console.error('Error deleting material:', error);

      let errorMessage = 'Erro ao excluir material';

      // Tratar erros específicos
      if (error.message?.includes('Cannot delete material that has available or reserved batches')) {
        errorMessage = 'Não é possível excluir este material pois ele possui lotes disponíveis ou reservados. Remova todos os lotes primeiro.';
      } else if (error.message?.includes('Material is being used in recipes')) {
        errorMessage = 'Não é possível excluir este material pois ele está sendo usado em receitas. Remova-o das receitas primeiro.';
      } else if (error.message?.includes('seed') || error.message?.includes('system')) {
        errorMessage = 'Este material de dados iniciais (seed) não pode ser excluído. Materiais de seed são protegidos pelo sistema.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleBatchSave = async (data: any) => {
    try {
      // Remove 'status' from data to prevent it from being sent
      if (data.status) {
        delete data.status;  // Ensure 'status' is not included in the request
      }
      await materialsApi.createBatch({
        ...data,
        materialId: selectedMaterial!.id,
      });
      toast({
        title: 'Sucesso',
        description: 'Lote adicionado com sucesso',
      });
      setBatchDialogOpen(false);

      // Reabrir dialog de detalhes se estava aberto antes
      if (selectedMaterial && returnToDetails) {
        setTimeout(() => {
          loadMaterialBatches(selectedMaterial.id);
          setDetailsDialogOpen(true);
          setReturnToDetails(false);
        }, 100);
      }

      loadMaterials();
      loadLowStockMaterials();
    } catch (error) {
      console.error('Error saving batch:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao salvar lote',
        variant: 'destructive',
      });
    }
  };

  const handleBatchDelete = async (batchId: string, batchInfo?: string) => {
    if (!confirm(`Tem certeza que deseja excluir o lote${batchInfo ? ` "${batchInfo}"` : ''}?`)) return;

    try {
      await materialsApi.deleteBatch(batchId);
      toast({
        title: 'Sucesso',
        description: 'Lote excluído com sucesso',
      });
      if (selectedMaterial && detailsDialogOpen) {
        loadMaterialBatches(selectedMaterial.id);
      }
      if (editingMaterial) {
        loadMaterialBatches(editingMaterial.id);
      }
      loadMaterials(); // Recarregar para atualizar estoque total
      loadLowStockMaterials();
    } catch (error: any) {
      console.error('Error deleting batch:', error);

      let errorMessage = 'Erro ao excluir lote';
      if (error.message?.includes('reserved')) {
        errorMessage = 'Não é possível excluir este lote pois ele está reservado para uma ordem de produção.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: 'Erro',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleBatchUpdate = async (batchId: string, data: Partial<MaterialBatch>) => {
    try {
      await materialsApi.updateBatch(batchId, data);
      toast({
        title: 'Sucesso',
        description: 'Lote atualizado com sucesso',
      });
      if (selectedMaterial && detailsDialogOpen) {
        loadMaterialBatches(selectedMaterial.id);
      }
      if (editingMaterial) {
        loadMaterialBatches(editingMaterial.id);
      }
      loadMaterials();
      loadLowStockMaterials();
    } catch (error: any) {
      console.error('Error updating batch:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao atualizar lote',
        variant: 'destructive',
      });
    }
  };

  const handleBatchCreate = async (data: Omit<MaterialBatch, 'id' | 'createdAt' | 'updatedAt' | 'totalCost'>) => {
    try {
      await materialsApi.createBatch(data);
      toast({
        title: 'Sucesso',
        description: 'Lote criado com sucesso',
      });
      if (selectedMaterial && detailsDialogOpen) {
        loadMaterialBatches(selectedMaterial.id);
      }
      if (editingMaterial) {
        loadMaterialBatches(editingMaterial.id);
      }
      loadMaterials();
      loadLowStockMaterials();
    } catch (error: any) {
      console.error('Error creating batch:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao criar lote',
        variant: 'destructive',
      });
    }
  };

  const openAddBatchDialog = (material: Material, fromDetails = false) => {
    setSelectedMaterial(material);
    if (fromDetails) {
      setReturnToDetails(true);
      setDetailsDialogOpen(false);
    } else {
      setReturnToDetails(false);
    }
    setBatchDialogOpen(true);
  };

  const openDetailsDialog = (material: Material) => {
    setSelectedMaterial(material);
    setMaterialBatches([]); // Limpar estado anterior
    loadMaterialBatches(material.id);
    setDetailsDialogOpen(true);
  };

  const getStockStatus = (material: Material) => {
    const lowStock = lowStockMaterials.find(ls => ls.id === material.id);
    if (lowStock) {
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          Baixo Estoque
        </Badge>
      );
    }
    return <Badge variant="outline">Normal</Badge>;
  };

  const getTotalStock = (material: Material) => {
    if (!material.batches) return 0;
    return material.batches.reduce((total, batch) => {
      if (batch.status === 'available') {
        return total + batch.qty;
      }
      return total;
    }, 0);
  };

  const getAverageCost = (material: Material) => {
    if (!material.batches || material.batches.length === 0) return 0;

    const availableBatches = material.batches.filter(batch => batch.status === 'available');
    if (availableBatches.length === 0) return 0;

    const totalValue = availableBatches.reduce((sum, batch) => sum + (batch.qty * batch.unitCost), 0);
    const totalQty = availableBatches.reduce((sum, batch) => sum + batch.qty, 0);

    return totalQty > 0 ? totalValue / totalQty : 0;
  };

  const getTotalValue = (material: Material) => {
    if (!material.batches) return 0;
    return material.batches.reduce((total, batch) => {
      if (batch.status === 'available') {
        total += batch.qty * batch.unitCost;
      }
      return total;
    }, 0);
  };

  const getLastPurchasePrice = (material: Material) => {
    if (!material.batches || material.batches.length === 0) return 0;

    const sortedBatches = [...material.batches].sort((a, b) =>
      new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
    );

    return sortedBatches[0]?.unitCost || 0;
  };

  return (
    <div className="space-y-6">
      {/* Low Stock Alert */}
      {lowStockMaterials.length > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {lowStockMaterials.length} material(is) com estoque baixo.{' '}
            <button className="underline">Ver detalhes</button>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Matérias-Primas</h2>
          <p className="text-muted-foreground">
            Gerencie matérias-primas, lotes de compra e receitas
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingMaterial(null)} data-testid="add-material">
              <Plus className="h-4 w-4 mr-2" />
              Nova Matéria-Prima
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingMaterial ? 'Editar Matéria-Prima' : 'Nova Matéria-Prima'}
              </DialogTitle>
            </DialogHeader>
            <MaterialForm
              material={editingMaterial}
              materialBatches={editingMaterial ? materialBatches : []}
              onSave={handleMaterialSave}
              onCancel={() => setDialogOpen(false)}
              onBatchUpdate={handleBatchUpdate}
              onBatchDelete={handleBatchDelete}
              onBatchCreate={handleBatchCreate}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div>
        {/* Materials List */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Materiais</CardTitle>
            <CardDescription>
              {materials.length} material(is) cadastrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Versão desktop - tabela */}
            <div className="hidden sm:block overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead className="hidden sm:table-cell">Unidade</TableHead>
                    <TableHead>Estoque</TableHead>
                    <TableHead className="hidden md:table-cell">Custo Médio</TableHead>
                    <TableHead className="hidden lg:table-cell">Valor Total</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        Carregando...
                      </TableCell>
                    </TableRow>
                  ) : materials.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        Nenhum material cadastrado
                      </TableCell>
                    </TableRow>
                  ) : (
                    materials.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{material.name}</div>
                            {material.sku && (
                              <div className="text-sm text-muted-foreground">
                                SKU: {material.sku}
                              </div>
                            )}
                            {/* Mostrar unidade em telas pequenas */}
                            <div className="text-sm text-muted-foreground sm:hidden">
                              {material.baseUnit}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{material.baseUnit}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{safeToFixed(getTotalStock(material), 3)} {material.baseUnit}</div>
                            <div className="text-sm text-muted-foreground">
                              Min: {material.minStock}
                            </div>
                            {/* Mostrar status em telas pequenas */}
                            <div className="sm:hidden mt-1">
                              {getStockStatus(material)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div>
                            <div className="font-medium">R$ {safeToFixed(getAverageCost(material), 4)}</div>
                            <div className="text-sm text-muted-foreground">
                              Último: R$ {safeToFixed(getLastPurchasePrice(material), 4)}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div>
                            <div className="font-medium text-green-600">R$ {safeToFixed(getTotalValue(material), 2)}</div>
                            <div className="text-sm text-muted-foreground">
                              {material.batches?.filter(b => b.status === 'available').length || 0} lote(s)
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">{getStockStatus(material)}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {/* Botão adicionar estoque */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openAddBatchDialog(material)}
                              aria-label={`Adicionar estoque - ${material.name}`}
                              title="Adicionar estoque"
                              className="text-green-600 hover:text-green-700"
                            >
                              <PackagePlus className="h-4 w-4" />
                            </Button>

                            {/* Botão ver detalhes */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openDetailsDialog(material)}
                              aria-label={`Ver detalhes - ${material.name}`}
                              data-testid="view-material"
                              title="Ver detalhes"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>

                            {/* Botão editar - sempre visível */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingMaterial(material);
                                loadMaterialBatches(material.id);
                                setDialogOpen(true);
                              }}
                              aria-label={`Editar material ${material.name}`}
                              data-testid="edit-material"
                              title="Editar material"
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>

                            {/* Botão de excluir */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMaterialDelete(material.id)}
                              aria-label={`Excluir material ${material.name}`}
                              data-testid="delete-material"
                              title="Excluir material"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Versão mobile - cards */}
            <div className="sm:hidden space-y-3">
              {loading ? (
                <div className="text-center py-8">Carregando...</div>
              ) : materials.length === 0 ? (
                <div className="text-center py-8">Nenhum material cadastrado</div>
              ) : (
                materials.map((material) => (
                  <Card key={material.id} className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="font-semibold">{material.name}</div>
                        {material.sku && (
                          <div className="text-sm text-muted-foreground">SKU: {material.sku}</div>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openAddBatchDialog(material)}
                          title="Adicionar estoque"
                          className="text-green-600 hover:text-green-700"
                        >
                          <PackagePlus className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openDetailsDialog(material)}
                          title="Ver detalhes"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingMaterial(material);
                            loadMaterialBatches(material.id);
                            setDialogOpen(true);
                          }}
                          title="Editar material"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-muted-foreground">Estoque</div>
                        <div className="font-medium">
                          {safeToFixed(getTotalStock(material), 3)} {material.baseUnit}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Min: {material.minStock}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Status</div>
                        <div>{getStockStatus(material)}</div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batch Dialog */}
      <Dialog open={batchDialogOpen} onOpenChange={setBatchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Novo Lote{selectedMaterial ? ` - ${selectedMaterial.name}` : ''}
            </DialogTitle>
          </DialogHeader>
          {selectedMaterial && (
            <MaterialBatchForm
              material={selectedMaterial}
              onSave={handleBatchSave}
              onCancel={() => setBatchDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Material Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onOpenChange={(open) => {
          setDetailsDialogOpen(open);
          if (!open) {
            setMaterialBatches([]);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedMaterial ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {selectedMaterial.name}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Tabs defaultValue="batches">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="batches">Lotes</TabsTrigger>
                    <TabsTrigger value="bom">Receitas</TabsTrigger>
                  </TabsList>

                  <TabsContent value="batches" className="space-y-4">
                    {/* Resumo de Custos */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {safeToFixed(
                            materialBatches
                              .filter(b => b.status === 'available')
                              .reduce((sum, b) => sum + b.qty, 0),
                            3
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {selectedMaterial.baseUnit} em estoque
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          R$ {safeToFixed(
                            (() => {
                              const available = materialBatches.filter(b => b.status === 'available');
                              if (available.length === 0) return 0;
                              const totalValue = available.reduce((sum, b) => sum + (b.qty * b.unitCost), 0);
                              const totalQty = available.reduce((sum, b) => sum + b.qty, 0);
                              return totalQty > 0 ? totalValue / totalQty : 0;
                            })(),
                            4
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Custo médio
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          R$ {safeToFixed(
                            materialBatches
                              .filter(b => b.status === 'available')
                              .reduce((sum, b) => sum + (b.qty * b.unitCost), 0),
                            2
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Valor total
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">
                          R$ {safeToFixed(
                            (() => {
                              if (materialBatches.length === 0) return 0;
                              const sorted = [...materialBatches].sort((a, b) =>
                                new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
                              );
                              return sorted[0]?.unitCost || 0;
                            })(),
                            4
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Última compra
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">Lotes Disponíveis</h4>
                      <Button
                        size="sm"
                        onClick={() => {
                          if (selectedMaterial) {
                            openAddBatchDialog(selectedMaterial, true);
                          }
                        }}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        Adicionar Lote
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {materialBatches.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          Nenhum lote disponível
                        </p>
                      ) : (
                        materialBatches.map((batch) => (
                          <div
                            key={batch.id}
                            className="p-3 border rounded-lg space-y-1"
                          >
                            <div className="flex justify-between items-start">
                              <div className="text-sm flex-1">
                                <div className="flex justify-between items-center mb-1">
                                  <div className="font-medium">
                                    {batch.qty} {batch.unit}
                                  </div>
                                  <div className="font-bold text-green-600">
                                    R$ {safeToFixed(batch.totalCost, 2)}
                                  </div>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                  <span>R$ {safeToFixed(batch.unitCost, 4)}/{batch.unit}</span>
                                  <span>{new Date(batch.receivedAt).toLocaleDateString('pt-BR')}</span>
                                </div>
                                {batch.supplier && (
                                  <div className="text-xs text-muted-foreground mt-1">
                                    Fornecedor: {batch.supplier}
                                  </div>
                                )}
                                {batch.lotCode && (
                                  <div className="text-xs text-muted-foreground">
                                    Lote: {batch.lotCode}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={
                                    batch.status === 'available'
                                      ? 'default'
                                      : batch.status === 'reserved'
                                        ? 'secondary'
                                        : 'outline'
                                  }
                                >
                                  {batch.status}
                                </Badge>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleBatchDelete(
                                    batch.id,
                                    `${batch.qty} ${batch.unit}${batch.lotCode ? ` (${batch.lotCode})` : ''}`
                                  )}
                                  className="h-6 w-6 p-0"
                                  title="Excluir lote"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                            {batch.expiryDate && (
                              <div className="text-xs text-muted-foreground">
                                Validade: {new Date(batch.expiryDate).toLocaleDateString('pt-BR')}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </TabsContent>

                  <TabsContent value="bom" className="space-y-4">
                    <BomManagement materialId={selectedMaterial.id} />
                  </TabsContent>
                </Tabs>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Carregando...</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
