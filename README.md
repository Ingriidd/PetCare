<p align="center">
  <img src="docs/banner.svg" width="100%" alt="PetCare — o cuidado do seu pet, organizado num só lugar"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-em%20desenvolvimento-2F6F68?style=flat-square" alt="Status: em desenvolvimento"/>
  <img src="https://img.shields.io/badge/Expo-SDK%2058-1E4D48?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58"/>
  <img src="https://img.shields.io/badge/React%20Native-0.88-4A8F87?style=flat-square&logo=react&logoColor=white" alt="React Native 0.88"/>
  <img src="https://img.shields.io/badge/TypeScript-6-2F6F68?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6"/>
  <img src="https://img.shields.io/badge/SQLite-local-1E4D48?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite local"/>
</p>

## 🐾 Sobre o projeto

O **PetCare** é um app mobile para tutores organizarem a rotina e a saúde dos seus pets: vacinas, medicamentos, consultas, alimentação e lembretes, tudo num só lugar.

Os dados ficam salvos **no próprio celular** com SQLite. O app funciona sem servidor, e a internet só é usada para buscar veterinários e pet shops próximos.

## ✨ Funcionalidades

| | |
|---|---|
| 👤 **Conta e perfil** | Cadastro e login (senhas salvas com hash), perfil com foto e cidade |
| 🐶 **Meus pets** | Cadastro de vários pets, com foto e informações de cada um |
| 💉 **Vacinas** | Histórico de vacinas e controle das próximas doses |
| 💊 **Medicamentos** | Registro de medicamentos e tratamentos |
| 🩺 **Consultas** | Agenda e histórico de consultas veterinárias |
| 🥣 **Ração** | Controle da ração de cada pet e registro das compras |
| 🔔 **Lembretes** | Notificações no celular para não esquecer nenhum cuidado |
| 📍 **Perto de você** | Veterinários e pet shops próximos, usando sua localização e o OpenStreetMap |

## 🛠️ Tecnologias

- **[Expo](https://expo.dev/) (SDK 58)** e **React Native**: app para Android e iOS com um código só
- **TypeScript**: código tipado e mais seguro
- **expo-sqlite**: banco de dados local (usuários, pets, vacinas, medicamentos, consultas, rações e compras)
- **expo-notifications**: lembretes agendados
- **expo-location** + **API Overpass (OpenStreetMap)**: busca de locais próximos
- **expo-image-picker** e **expo-file-system**: fotos de perfil e dos pets
- **expo-crypto** e **expo-secure-store**: hash de senhas e sessão segura
- **react-native-svg** e **Poppins**: ilustrações e identidade visual

## 📁 Estrutura

```
src/
├── components/   # componentes visuais (avatar, ilustração, patinha)
├── database/     # criação e conexão do banco SQLite
├── screens/      # telas do app (pets, vacinas, consultas, rações...)
├── services/     # regras e acesso aos dados de cada funcionalidade
│   └── locais/   # busca de veterinários e pet shops (OpenStreetMap)
├── theme/        # cores e fontes
└── utils/        # funções de datas
App.tsx           # navegação entre as telas
```

## ▶️ Como rodar

Você precisa do [Node.js](https://nodejs.org/) instalado e do app **Expo Go** no celular (ou de um emulador Android).

```bash
git clone https://github.com/Ingriidd/PetCare.git
cd PetCare
npm install
npx expo start
```

Depois, é só ler o QR Code com o Expo Go.

> No PowerShell do Windows, se aparecer erro de permissão de scripts, use `npm.cmd install` e `npx.cmd expo start`.

## 👩‍💻 Autora

Feito com carinho por **Ingrid Moreira**, estudante de Engenharia da Computação.

<a href="https://github.com/Ingriidd">GitHub</a> · <a href="https://www.linkedin.com/in/ingrid-aparecida-166304228/">LinkedIn</a>

## 📄 Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).
