import { Box, SimpleGrid, Heading, Text, VStack } from "@chakra-ui/react";
import { LuUsers, LuDumbbell, LuClipboardList, LuWallet, LuShieldAlert } from "react-icons/lu";
import { SectionCard } from "../components/SectionCard";

export function HomeView() {
  return (
    <Box>
      <VStack gap="6" align="flex-start" mb="12">
        <Heading 
          size="4xl" 
          fontWeight="extrabold" 
          letterSpacing="tight"
          bgGradient="to-r"
          gradientFrom="blue.600"
          gradientTo="cyan.400"
          bgClip="text"
        >
          Bienvenido a Alentapp
        </Heading>
        <Text fontSize="xl" color="fg.muted" maxW="2xl">
          El panel de administración central para gestionar todos los aspectos de tu club. 
          Selecciona una sección a continuación para comenzar.
        </Text>
      </VStack>

      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="8">
        <SectionCard 
          title="Miembros"
          description="Administra el padrón de socios, sus categorías, estados de cuenta y datos personales."
          to="/members"
          icon={LuUsers}
        />

        <SectionCard 
          title="Deportes"
          description="Gestiona el catálogo de deportes del club, sus cupos, precios y requisitos de certificado médico."
          to="/sports"
          icon={LuDumbbell}
        />

        <SectionCard 
          title="Inscripciones"
          description="Administra las inscripciones de socios en los deportes, controla cupos disponibles y estados."
          to="/enrollments"
          icon={LuClipboardList}
        />

        <SectionCard
          title="Pagos"
          description="Registra pagos mensuales, consulta estados de deuda y administra comprobantes financieros."
          to="/payments"
          icon={LuWallet}
        />

        <SectionCard
          title="Sanciones"
          description="Registrá y gestioná las medidas disciplinarias aplicadas a los socios por la comisión directiva."
          to="/disciplines"
          icon={LuShieldAlert}
        />
        <SectionCard 
          title="Préstamos"
          description="Gestiona los préstamos de materiales y recursos a los socios de categorías autorizadas."
          to="/equipment-loans"
          icon={LuClipboardList}
        />
                
      </SimpleGrid>
    </Box>
  );
}
