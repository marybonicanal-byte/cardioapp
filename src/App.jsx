import { auth } from "./firebase";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from "firebase/auth";
import { useEffect, useState } from "react";
import "./App.css";

function App() {

  // ====== ESTADOS ======
  const [currentModule, setCurrentModule] = useState(null);
  const [stage, setStage] = useState("modules");
  const [pretestAnswers, setPretestAnswers] = useState({});
  const [posttestAnswers, setPosttestAnswers] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});

  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showLoginModal, setShowLoginModal] = useState(false);

  // ====== FIREBASE AUTH LISTENER ======
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // ====== AUTH FUNÇÕES ======
  const handleRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      alert("Usuário criado com sucesso!");
      setShowLoginModal(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("Login realizado!");
      setShowLoginModal(false);
    } catch (error) {
      alert("Erro: " + error.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  // ====== LISTA DE MÓDULOS ======
  const modules = [
    { name: "Anatomia Cardíaca" },
    { name: "Fisiologia" },
    { name: "Histologia" },
    { name: "Biologia Celular" },
    { name: "Habilidades" },
    { name: "Simulador" },
    { name: "Bioquímica" },
  ];

  // ====== QUESTÕES ======
  const pretestQuestions = [
    { question: "O coração tem quatro câmaras.", answer: "true" },
    { question: "O ventrículo esquerdo bombeia sangue para os pulmões.", answer: "false" },
    { question: "As artérias coronárias irrigam o coração.", answer: "true" },
    { question: "O nodo sinoatrial é o marcapasso natural do coração.", answer: "true" },
    { question: "O átrio direito recebe sangue oxigenado.", answer: "false" },
  ];

  const posttestQuestions = [
    { question: "O ventrículo direito bombeia sangue para os pulmões.", answer: "true" },
    { question: "O nodo atrioventricular inicia a contração atrial.", answer: "false" },
    { question: "As veias coronárias drenam o sangue do coração.", answer: "true" },
    { question: "O átrio esquerdo recebe sangue oxigenado.", answer: "true" },
    { question: "O septo interventricular separa átrios e ventrículos.", answer: "false" },
  ];

  // ====== FUNÇÕES ======
  const handleAnswer = (index, value, type) => {
    if (type === "pre") {
      if (pretestAnswers[index] != null) return;
      setPretestAnswers({ ...pretestAnswers, [index]: value });
    } else {
      if (posttestAnswers[index] != null) return;
      setPosttestAnswers({ ...posttestAnswers, [index]: value });
    }
  };

  const finalizePretest = () => {
    setCompletedSteps(prev => ({
      ...prev,
      [currentModule]: { ...prev[currentModule], pretest: true }
    }));
    setStage("pretestResults");
  };

  const finalizePosttest = () => {
    setCompletedSteps(prev => ({
      ...prev,
      [currentModule]: { ...prev[currentModule], posttest: true }
    }));
    setStage("posttestResults");
  };

  const calculateScore = (answers, questions) => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.answer) score++;
    });
    return score;
  };

  const handleStartPretest = (modName) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    setCurrentModule(modName);
    setStage("pretest");
    setPretestAnswers({});
  };

  const goToContent = () => setStage("content");
  const goToPosttest = () => {
  setCompletedSteps(prev => ({
    ...prev,
    [currentModule]: { ...prev[currentModule], module: true }
  }));

  setStage("posttest");
};
  const goBackToModules = () => setStage("modules");

  // ====== RENDER MODULES ======
  if (stage === "modules") {

    const totalModules = modules.length;
    const completedModules = Object.values(completedSteps).filter(
      (mod) => mod?.pretest && mod?.posttest
    ).length;

    return (
      <div className="app-container">

        {/* Perfil */}
        <button 
          className="profile-icon"
          onClick={() => setShowLoginModal(true)}
        >
          👤
        </button>

        {user && (
          <div style={{ textAlign: "right", marginBottom: 10 }}>
            Logada como: <strong>{user.email}</strong>
            <button onClick={handleLogout} style={{ marginLeft: 10 }}>
              Sair
            </button>
          </div>
        )}

        {/* Título */}
        <h1 className="title">
          Cardiologia <span className="digital">Digital</span>
        </h1>

        <div className="module-stats">
          <div className="stat-card">
            <h3>Módulos completos</h3>
            <p>{completedModules}</p>
          </div>
          <div className="stat-card">
            <h3>Total de módulos</h3>
            <p>{totalModules}</p>
          </div>
        </div>

        <div className="modules-container">
          {modules.map((mod) => (
            <div key={mod.name} className="module-card">
  <h2>📖 {mod.name}</h2>

  <ul className="module-steps">
    <li>
      <div
        className={`circle ${
          completedSteps[mod.name]?.pretest ? "completed" : ""
        }`}
      ></div>
      Pré-teste
    </li>

    <li>
      <div
        className={`circle ${
          completedSteps[mod.name]?.module ? "completed" : ""
        }`}
      ></div>
      Módulo
    </li>

    <li>
      <div
        className={`circle ${
          completedSteps[mod.name]?.posttest ? "completed" : ""
        }`}
      ></div>
      Pós-teste
    </li>
  </ul>

  <button
    className="start-button"
    onClick={() => handleStartPretest(mod.name)}
  >
    ▶️ Iniciar Pré-teste
  </button>
</div>
          ))}
        </div>

        {/* LOGIN MODAL */}
{showLoginModal && !user && (
  <div className="login-modal">
    <div className="login-modal-content">

      <h2>Faça login</h2>

      <button
        className="close-modal"
        onClick={() => setShowLoginModal(false)}
      >
        ✖
      </button>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Senha"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Entrar</button>
      <button onClick={handleRegister}>Criar Conta</button>

    </div>
  </div>
)}
</div>);
  }

  // ====== PRÉ-TESTE ======
  if (stage === "pretest") {
    return (
      <div className="pretest-container">
        <h2>Pré-teste - {currentModule}</h2>
        {pretestQuestions.map((q, idx) => (
          <div key={idx}>
            <p>{q.question}</p>
            <button onClick={() => handleAnswer(idx, "true", "pre")}>Verdadeiro</button>
            <button onClick={() => handleAnswer(idx, "false", "pre")}>Falso</button>
          </div>
        ))}
        <button onClick={finalizePretest}>Finalizar</button>
      </div>
    );
  }

  // ====== RESULTADO PRÉ ======
  if (stage === "pretestResults") {
    const score = calculateScore(pretestAnswers, pretestQuestions);
    return (
      <div>
        <h2>Resultado</h2>
        <p>Acertos: {score}</p>
        <button onClick={goToContent}>Ir para conteúdo</button>
      </div>
    );
  }

  // ====== CONTEÚDO ======
  if (stage === "content") {
    return (
      <div>
        <h2>Conteúdo - {currentModule}</h2>
        <button onClick={goToPosttest}>Ir para Pós-teste</button>
      </div>
    );
  }

  // ====== PÓS-TESTE ======
  if (stage === "posttest") {
    return (
      <div>
        <h2>Pós-teste - {currentModule}</h2>
        {posttestQuestions.map((q, idx) => (
          <div key={idx}>
            <p>{q.question}</p>
            <button onClick={() => handleAnswer(idx, "true", "post")}>Verdadeiro</button>
            <button onClick={() => handleAnswer(idx, "false", "post")}>Falso</button>
          </div>
        ))}
        <button onClick={finalizePosttest}>Finalizar</button>
      </div>
    );
  }

  if (stage === "posttestResults") {
    const score = calculateScore(posttestAnswers, posttestQuestions);
    return (
      <div>
        <h2>Resultado Pós-teste</h2>
        <p>Acertos: {score}</p>
        <button onClick={goBackToModules}>Voltar</button>
      </div>
    );
  }

  return null;
}

export default App;