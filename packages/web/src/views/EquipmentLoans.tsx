import { 
  Table,
  Button, 
  Heading, 
  HStack, 
  IconButton,
  Stack, 
  Text, 
  Box,
  Flex,
  Input,
  Center,
  Spinner
} from "@chakra-ui/react";
import { LuPlus, LuCheck, LuRefreshCw, LuX, LuClipboardList } from "react-icons/lu";
import { useEffect, useState } from "react";
import { membersService } from "../services/members";
import { equipmentLoansService } from "../services/equipment-loans";
import type { MemberDTO, EquipmentLoanDTO, CreateEquipmentLoanRequest, EquipmentLoanStatus } from "@alentapp/shared";
import { 
  DialogRoot, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogBody, 
  DialogFooter, 
  DialogActionTrigger,
  DialogCloseTrigger
} from "../components/ui/dialog";
import { Field } from "../components/ui/field";
import { 
  SelectRoot, 
  SelectTrigger, 
  SelectValueText, 
  SelectContent, 
  SelectItem, 
  createListCollection 
} from "../components/ui/select";

export function EquipmentLoansView() {
  const [loans, setLoans] = useState<EquipmentLoanDTO[]>([]);
  const [members, setMembers] = useState<MemberDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for the modal
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState<CreateEquipmentLoanRequest>({
    item_name: "",
    member_id: "",
  });

  const fetchLoans = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await equipmentLoansService.getAll();
      setLoans(data);
    } catch (err: any) {
      console.error("Error al cargar los préstamos", err);
      setError(err.message || "Error al cargar los préstamos");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMembers = async () => {
    setIsLoadingMembers(true);
    try {
      const data = await membersService.getAll();
      // Only show members that can borrow (Pleno or Honorario) for a better UX, 
      // though the backend also validates it.
      setMembers(data.filter(m => m.category !== 'Cadete'));
    } catch (err: any) {
      console.error("Error al cargar los miembros", err);
    } finally {
      setIsLoadingMembers(false);
    }
  };

  const membersCollection = createListCollection({
    items: members.map(m => ({ label: `${m.name} (DNI: ${m.dni})`, value: m.id })),
  });

  const openCreateModal = () => {
    setFormData({ 
        item_name: "", 
        member_id: "", 
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.member_id) {
        alert("Debe seleccionar un socio");
        return;
    }
    setIsSubmitting(true);
    try {
      await equipmentLoansService.create(formData);
      setIsDialogOpen(false);
      fetchLoans();
    } catch (err: any) {
      alert(err.message || "Error al registrar el préstamo");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: EquipmentLoanStatus) => {
    let action = "";
    switch(status) {
        case 'Devuelto': action = "marcar como devuelto"; break;
        case 'Dañado': action = "marcar como dañado"; break;
        case 'Cancelado': action = "cancelar"; break;
    }

    if (window.confirm(`¿Confirmar que desea ${action} este préstamo?`)) {
        try {
            await equipmentLoansService.updateStatus(id, { status });
            fetchLoans();
        } catch (err: any) {
            alert(err.message || "Error al actualizar el estado");
        }
    }
  };

  useEffect(() => {
    fetchLoans();
    fetchMembers();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
        case 'Devuelto': return 'green';
        case 'Dañado': return 'orange';
        case 'Cancelado': return 'red';
        default: return 'blue';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
        case 'Devuelto': return 'Devuelto';
        case 'Dañado': return 'Dañado';
        case 'Cancelado': return 'Cancelado';
        default: return 'En Préstamo';
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString();
  };

  return (
    <DialogRoot open={isDialogOpen} onOpenChange={(e) => setIsDialogOpen(e.open)}>
      <Stack gap="8">
        <Flex justify="space-between" align="center">
          <Stack gap="1">
            <Heading size="2xl" fontWeight="bold">Préstamos de Equipamiento</Heading>
            <Text color="fg.muted" fontSize="md">
              Gestiona los préstamos de materiales y recursos a los socios.
            </Text>
          </Stack>
          <HStack gap="3">
            <Button variant="outline" onClick={fetchLoans} disabled={isLoading}>
              <LuRefreshCw /> Actualizar
            </Button>
            <Button colorPalette="blue" size="md" onClick={openCreateModal}>
              <LuPlus /> Nuevo Préstamo
            </Button>
          </HStack>
        </Flex>

        {error && (
            <Box p="4" bg="red.50" color="red.700" borderRadius="md" border="1px solid" borderColor="red.200">
                <Text fontWeight="bold">Error:</Text>
                <Text>{error}</Text>
            </Box>
        )}

        {/* Modal para registrar préstamo */}
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Préstamo</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Stack gap="4">
                <Field label="Socio (Solo Pleno/Honorario)" required>
                  <SelectRoot 
                    collection={membersCollection} 
                    value={[formData.member_id]}
                    onValueChange={(e) => setFormData({ ...formData, member_id: e.value[0] })}
                    disabled={isLoadingMembers}
                  >
                    <SelectTrigger>
                      <SelectValueText placeholder="Seleccione un socio" />
                    </SelectTrigger>
                    <SelectContent portalRef={null}>
                      {membersCollection.items.map((m) => (
                        <SelectItem item={m} key={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </SelectRoot>
                </Field>

                <Field label="Equipo / Ítem" required>
                    <Input 
                        placeholder="Ej: Pelota de Rugby, Pesas, etc." 
                        value={formData.item_name}
                        onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
                        required
                    />
                </Field>
              </Stack>
            </DialogBody>
            <DialogFooter>
              <DialogActionTrigger asChild>
                <Button variant="outline">Cancelar</Button>
              </DialogActionTrigger>
              <Button type="submit" colorPalette="blue" loading={isSubmitting}>
                Registrar Préstamo
              </Button>
            </DialogFooter>
            <DialogCloseTrigger />
          </form>
        </DialogContent>

        <Box 
            bg="bg.panel" 
            borderRadius="xl" 
            boxShadow="sm" 
            borderWidth="1px" 
            overflow="hidden"
            minH="300px"
        >
            {isLoading ? (
                <Center h="300px">
                    <Spinner size="xl" color="blue.500" />
                </Center>
            ) : loans.length === 0 ? (
                <Center h="300px">
                    <Text color="fg.muted">No hay préstamos registrados.</Text>
                </Center>
            ) : (
                <Table.Root size="md" variant="line">
                    <Table.Header bg="bg.muted/50">
                        <Table.Row>
                            <Table.ColumnHeader py="4">Socio</Table.ColumnHeader>
                            <Table.ColumnHeader py="4">Equipo</Table.ColumnHeader>
                            <Table.ColumnHeader py="4">Fecha Préstamo</Table.ColumnHeader>
                            <Table.ColumnHeader py="4">Devolución</Table.ColumnHeader>
                            <Table.ColumnHeader py="4">Estado</Table.ColumnHeader>
                            <Table.ColumnHeader py="4" textAlign="end">Acciones</Table.ColumnHeader>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {loans.map((l) => (
                            <Table.Row key={l.id}>
                                <Table.Cell fontWeight="semibold">{l.member_name}</Table.Cell>
                                <Table.Cell>{l.item_name}</Table.Cell>
                                <Table.Cell>{formatDate(l.loan_date)}</Table.Cell>
                                <Table.Cell>{formatDate(l.return_date)}</Table.Cell>
                                <Table.Cell>
                                    <Box 
                                        display="inline-block" 
                                        px="2" py="0.5" 
                                        borderRadius="md" 
                                        bg={`${getStatusColor(l.status)}.50`} 
                                        color={`${getStatusColor(l.status)}.700`} 
                                        fontSize="xs" fontWeight="bold"
                                    >
                                        {getStatusLabel(l.status)}
                                    </Box>
                                </Table.Cell>
                                <Table.Cell textAlign="end">
                                    {l.status === 'Prestado' && (
                                        <HStack gap="2" justify="flex-end">
                                            <IconButton 
                                                size="sm" 
                                                variant="ghost" 
                                                colorPalette="green" 
                                                title="Marcar como devuelto"
                                                onClick={() => handleUpdateStatus(l.id, 'Devuelto')}
                                            >
                                                <LuCheck />
                                            </IconButton>
                                            <IconButton 
                                                size="sm" 
                                                variant="ghost" 
                                                colorPalette="orange" 
                                                title="Marcar como dañado"
                                                onClick={() => handleUpdateStatus(l.id, 'Dañado')}
                                            >
                                                <LuRefreshCw />
                                            </IconButton>
                                            <IconButton 
                                                size="sm" 
                                                variant="ghost" 
                                                colorPalette="red" 
                                                title="Cancelar préstamo"
                                                onClick={() => handleUpdateStatus(l.id, 'Cancelado')}
                                            >
                                                <LuX />
                                            </IconButton>
                                        </HStack>
                                    )}
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
            )}
        </Box>
      </Stack>
    </DialogRoot>
  );
}