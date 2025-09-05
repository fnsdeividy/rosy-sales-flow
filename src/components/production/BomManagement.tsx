import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calculator } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductBomForm } from './ProductBomForm';
import { RecipeScaler } from './RecipeScaler';
import { materialsApi, ProductBom } from '@/services/production';
import { useToast } from '@/hooks/use-toast';

interface BomManagementProps {
  materialId: string;
}

export function BomManagement({ materialId }: BomManagementProps) {
  const [bomItems, setBomItems] = useState<ProductBom[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [scalerDialogOpen, setScalerDialogOpen] = useState(false);
  const [editingBom, setEditingBom] = useState<ProductBom | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const { toast } = useToast();

  useEffect(() => {
    // For now, we'll show BOM items where this material is used
    // In a full implementation, you'd have a way to get this data
    setBomItems([]);
    setLoading(false);
  }, [materialId]);

  const handleBomSave = async (data: any) => {
    try {
      if (editingBom) {
        await materialsApi.updateBomItem(editingBom.id, data);
        toast({
          title: 'Sucesso',
          description: 'Item da receita atualizado com sucesso',
        });
      } else {
        await materialsApi.createBomItem(data);
        toast({
          title: 'Sucesso',
          description: 'Item adicionado à receita com sucesso',
        });
      }
      setDialogOpen(false);
      setEditingBom(null);
      // Reload BOM items
    } catch (error) {
      console.error('Error saving BOM item:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao salvar item da receita',
        variant: 'destructive',
      });
    }
  };

  const handleBomDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja remover este item da receita?')) return;

    try {
      await materialsApi.deleteBomItem(id);
      toast({
        title: 'Sucesso',
        description: 'Item removido da receita com sucesso',
      });
      // Reload BOM items
    } catch (error) {
      console.error('Error deleting BOM item:', error);
      toast({
        title: 'Erro',
        description: 'Erro ao remover item da receita',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="font-medium">Receitas que usam este material</h4>
        <div className="flex gap-2">
          <Dialog open={scalerDialogOpen} onOpenChange={setScalerDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Calculator className="h-4 w-4 mr-1" />
                Escalar
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Escalar Receita</DialogTitle>
              </DialogHeader>
              <RecipeScaler
                onClose={() => setScalerDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" />
                Receita
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingBom ? 'Editar Item da Receita' : 'Adicionar à Receita'}
                </DialogTitle>
              </DialogHeader>
              <ProductBomForm
                materialId={materialId}
                bomItem={editingBom}
                onSave={handleBomSave}
                onCancel={() => setDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-4">Carregando...</div>
      ) : bomItems.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>Este material ainda não é usado em nenhuma receita</p>
          <p className="text-sm">Clique em "Receita" para adicionar a um produto</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Quantidade</TableHead>
              <TableHead>Desperdício</TableHead>
              <TableHead>Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bomItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{item.material?.name || 'Produto'}</div>
                    {item.notes && (
                      <div className="text-sm text-muted-foreground">{item.notes}</div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {item.qty} {item.unit}
                </TableCell>
                <TableCell>
                  {item.wastePercent > 0 && (
                    <Badge variant="secondary">
                      +{item.wastePercent}%
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingBom(item);
                        setDialogOpen(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleBomDelete(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
