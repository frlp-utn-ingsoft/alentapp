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
  Spinner,
  Center,
  Input,
} from "@chakra-ui/react";
import { LuPlus, LuPencil, LuTrash2, LuRefreshCw } from "react-icons/lu";
import { useEffect, useState } from "react";
import { disciplinesService } from "../services/disciplines";
import { membersService } from "../services/members";
import type { DisciplineDTO, CreateDisciplineRequest, UpdateDisciplineRequest, MemberDTO } from "@alentapp/shared";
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

const suspensionTypes = createListCollection({
  items: [
    { label: "Suspensión total", value: "true" },
    { label: "Restricción parcial", value: "false" },
  ],
});

export function DisciplinesView() {
  const [disciplines, setDisciplines] = useState<DisciplineDTO[]>([]);
  const [members, setMembers] = useState<MemberDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado del modal
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingDisciplineId, setEditingDisciplineId] = useState<string | null>(null);

  // Estado del formulario
  const [formData, setFormData] = useState<CreateDisciplineRequest>({
    reason: "",
    start_date: "",
    end_date: "",
    is_total_suspension: false,
    member_id: "",
  });

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [disciplinesData, membersData] = await Promise.all([
        disciplinesService.getAll(),
        membersService.getAll(),
      ]);
      setDisciplines(disciplinesData);
      setMembers(membersData);
    } catch (err: any) {
      setError(err.message || "Error al cargar los datos");
    } finally {
      setIsLoading(false);
    }
  };

  const membersCollection = createListCollection({
    items: members.map(m => ({ label: `${m.name} (${m.dni})`, value: m.id })),
  });

  const openCreateModal = () => {
    setEditingDisciplineId(null);
    setFormData({ reason: "", start_date: "", end_date: "", is_total_suspension: false, member_id: "" });
    setIsDialogOpen(true);
  };

  const openEditModal = (discipline: DisciplineDTO) => {
    setEditingDisciplineId(discipline.id);
    setFormData({
      reason: discipline.reason,
      start_date: discipline.start_date,
      end_date: discipline.end_date,
      is_total_suspension: discipline.is_total_suspension,
      member_id: discipline.member_id,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingDisciplineId) {
        const updateData: UpdateDisciplineRequest = {
          reason: formData.reason,
          start_date: formData.start_date,
          end_date: formData.end_date,
          is_total_suspension: formData.is_total_suspension,
        };
        await disciplinesService.update(editingDisciplineId, updateData);
      } else {
        await disciplinesService.create(formData);
      }
      setIsDialogOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || "Error al guardar la sanción");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, reason: string) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar la sanción "${reason}"? Esta acción no se puede deshacer.`)) {
      try {
        await disciplinesService.delete(id);
        fetchData();
      } catch (err: any) {
        alert(err.message || "Error al eliminar la sanción");
      }
    }
  };

  const getMemberName = (memberId: string) => {
    const member = members.find(m => m.id === memberId);
    return member ? member.name : memberId;
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <DialogRoot open={isDialogOpen} onOpenChange={(e) => setIsDialogOpen(e.open)}>
      <Stack gap="8">
        <Flex justify="space-between" align="center">
          <Stack gap="1">
            <Heading size="2xl" fontWeight="bold">Sanciones Disciplinarias</Heading>
            <Text color="fg.muted" fontSize="md">
              Registrá y gestioná las medidas disciplinarias aplicadas a los socios del club.
            </Text>
          </Stack>
          <HStack gap="3">
            <Button variant="outline" onClick={fetchData} disabled={isLoading}>
              <LuRefreshCw /> Actualizar
            </Button>
            <Button colorPalette="blue" size="md" onClick={openCreateModal}>
              <LuPlus /> Nueva Sanción
            </Button>
          </HStack>
        </Flex>

        {/* Modal para crear/editar sanción */}
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingDisciplineId ? "Editar Sanción" : "Nueva Sanción Disciplinaria"}</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Stack gap="4">
                {/* Socio solo se puede elegir al crear, no al editar */}
                {!editingDisciplineId && (
                  <Field label="Socio" required>
                    <SelectRoot
                      collection={membersCollection}
                      value={formData.member_id ? [formData.member_id] : []}
                      onValueChange={(e) => setFormData({ ...formData, member_id: e.value[0] })}
                    >
                      <SelectTrigger>
                        <SelectValueText placeholder="Seleccioná un socio" />
                      </SelectTrigger>
                      <SelectContent>
                        {membersCollection.items.map((item) => (
                          <SelectItem item={item} key={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </SelectRoot>
                  </Field>
                )}

                <Field label="Motivo" required>
                  <Input
                    placeholder="Describí el motivo de la sanción"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Fecha de inicio" required>
                  <Input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Fecha de fin" required>
                  <Input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Tipo de suspensión" required>
                  <SelectRoot
                    collection={suspensionTypes}
                    value={[String(formData.is_total_suspension)]}
                    onValueChange={(e) => setFormData({ ...formData, is_total_suspension: e.value[0] === "true" })}
                  >
                    <SelectTrigger>
                      <SelectValueText placeholder="Seleccioná el tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {suspensionTypes.items.map((item) => (
                        <SelectItem item={item} key={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </SelectRoot>
                </Field>
              </Stack>
            </DialogBody>
            <DialogFooter>
              <DialogActionTrigger asChild>
                <Button variant="outline">Cancelar</Button>
              </DialogActionTrigger>
              <Button type="submit" colorPalette="blue" loading={isSubmitting}>
                {editingDisciplineId ? "Guardar Cambios" : "Crear Sanción"}
              </Button>
            </DialogFooter>
            <DialogCloseTrigger />
          </form>
        </DialogContent>

        {error && (
          <Box p="4" bg="red.50" color="red.700" borderRadius="md" border="1px solid" borderColor="red.200">
            <Text fontWeight="bold">Error:</Text>
            <Text>{error}</Text>
          </Box>
        )}

        <Box
          bg="bg.panel"
          borderRadius="xl"
          boxShadow="sm"
          borderWidth="1px"
          overflow="hidden"
          minH="300px"
          position="relative"
        >
          {isLoading ? (
            <Center h="300px">
              <Stack align="center" gap="4">
                <Spinner size="xl" color="blue.500" />
                <Text color="fg.muted">Cargando sanciones...</Text>
              </Stack>
            </Center>
          ) : disciplines.length === 0 ? (
            <Center h="300px">
              <Stack align="center" gap="4">
                <Text color="fg.muted">No hay sanciones registradas.</Text>
                <Button variant="ghost" onClick={fetchData}>Reintentar</Button>
              </Stack>
            </Center>
          ) : (
            <Table.Root size="md" variant="line" interactive>
              <Table.Header>
                <Table.Row bg="bg.muted/50">
                  <Table.ColumnHeader py="4">Socio</Table.ColumnHeader>
                  <Table.ColumnHeader py="4">Motivo</Table.ColumnHeader>
                  <Table.ColumnHeader py="4">Desde</Table.ColumnHeader>
                  <Table.ColumnHeader py="4">Hasta</Table.ColumnHeader>
                  <Table.ColumnHeader py="4">Tipo</Table.ColumnHeader>
                  <Table.ColumnHeader py="4" textAlign="end">Acciones</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {disciplines.map((discipline) => (
                  <Table.Row key={discipline.id} _hover={{ bg: "bg.muted/30" }}>
                    <Table.Cell fontWeight="semibold" color="fg.emphasized">
                      {getMemberName(discipline.member_id)}
                    </Table.Cell>
                    <Table.Cell color="fg.muted">{discipline.reason}</Table.Cell>
                    <Table.Cell color="fg.muted">{discipline.start_date}</Table.Cell>
                    <Table.Cell color="fg.muted">{discipline.end_date}</Table.Cell>
                    <Table.Cell>
                      <Box
                        display="inline-block"
                        px="2"
                        py="0.5"
                        borderRadius="md"
                        bg={discipline.is_total_suspension ? 'red.50' : 'orange.50'}
                        color={discipline.is_total_suspension ? 'red.700' : 'orange.700'}
                        fontSize="xs"
                        fontWeight="bold"
                      >
                        {discipline.is_total_suspension ? "Suspensión total" : "Restricción parcial"}
                      </Box>
                    </Table.Cell>
                    <Table.Cell textAlign="end">
                      <HStack gap="2" justify="flex-end">
                        <IconButton
                          variant="ghost"
                          size="sm"
                          aria-label="Editar sanción"
                          onClick={() => openEditModal(discipline)}
                        >
                          <LuPencil />
                        </IconButton>
                        <IconButton
                          variant="ghost"
                          size="sm"
                          colorPalette="red"
                          aria-label="Eliminar sanción"
                          onClick={() => handleDelete(discipline.id, discipline.reason)}
                        >
                          <LuTrash2 />
                        </IconButton>
                      </HStack>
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
