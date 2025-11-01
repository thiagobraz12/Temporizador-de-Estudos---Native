import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  Vibration,
} from "react-native";

/**
 * StudyTimer
 * - Entrada: minutos (numeric)
 * - Controles: Iniciar / Pausar / Resetar
 * - Mostra MM:SS
 * - Altera cor quando < 60s
 * - Mensagem e vibração ao finalizar
 * - Estatísticas: sessoesCompletas, totalSegundosEstudados
 */

export default function StudyTimer() {
  const [minutosInput, setMinutosInput] = useState("25"); // string para TextInput
  const [tempoInicialSegundos, setTempoInicialSegundos] = useState(25 * 60);
  const [segundosRestantes, setSegundosRestantes] = useState(25 * 60);
  const [ativo, setAtivo] = useState(false);
  const [sessoesCompletas, setSessoesCompletas] = useState(0);
  const [totalSegundosEstudados, setTotalSegundosEstudados] = useState(0);

  const intervalRef = useRef(null);
  const isMounted = useRef(true);

  // Formatador MM:SS (com zeros à esquerda)
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    const mm = String(m).padStart(2, "0");
    const ss = String(s).padStart(2, "0");
    return `${mm}:${ss}`;
  };

  // Atualiza tempo inicial quando o usuário altera o input e confirma (ao clicar em 'Set' ou Reset)
  const applyMinutos = () => {
    const v = parseInt(minutosInput, 10);
    if (!isFinite(v) || v <= 0) {
      Alert.alert("Entrada inválida", "Informe um número de minutos maior que 0.");
      return;
    }
    const segs = v * 60;
    setTempoInicialSegundos(segs);
    setSegundosRestantes(segs);
    setAtivo(false);
    clearInterval(intervalRef.current);
  };

  // Iniciar
  const iniciar = () => {
    // se já ativo, não faz
    if (ativo) return;
    // se tempo zerado, reconfigura com tempo inicial
    if (segundosRestantes <= 0) {
      setSegundosRestantes(tempoInicialSegundos);
    }
    setAtivo(true);
  };

  // Pausar
  const pausar = () => {
    setAtivo(false);
  };

  // Resetar
  const resetar = () => {
    setAtivo(false);
    clearInterval(intervalRef.current);
    setSegundosRestantes(tempoInicialSegundos);
  };

  // Hook: cria/limpa interval quando 'ativo' muda
  useEffect(() => {
    if (ativo) {
      // evita múltiplos intervalos
      if (intervalRef.current) clearInterval(intervalRef.current);

      intervalRef.current = setInterval(() => {
        setSegundosRestantes((prev) => {
          return prev - 1;
        });
      }, 1000);
    } else {
      // pausa
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    // cleanup quando desmonta
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [ativo]);

  // Hook: detectar quando chega a zero
  useEffect(() => {
    if (!isMounted.current) return;
    if (segundosRestantes <= 0) {
      // parar o timer
      setAtivo(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      // registrar sessão completa e tempo total
      setSessoesCompletas((prev) => prev + 1);
      setTotalSegundosEstudados((prev) => prev + tempoInicialSegundos);

      // Alerta visual e vibração
      Alert.alert("Sessão concluída", "Parabéns — sessão finalizada!");
      // vibra (opcional) - curto/longos dependendo da plataforma
      if (Vibration && typeof Vibration.vibrate === "function") {
        // padrão: 500ms
        Vibration.vibrate(500);
      }

      // garante que não vá para negativos
      setSegundosRestantes(0);
    }
  }, [segundosRestantes, tempoInicialSegundos]);

  // Limpar intervalo ao desmontar componente
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Converte totalSegundosEstudados para hh:mm:ss exibível
  const formatDuration = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
    return `${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  };

  // Cor do display (alerta se < 60s)
  const displayStyle = segundosRestantes <= 60 ? styles.timeDanger : styles.timeNormal;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Temporizador de Estudos</Text>

      <View style={styles.row}>
        <TextInput
          style={styles.input}
          value={minutosInput}
          onChangeText={(t) => setMinutosInput(t.replace(/[^0-9]/g, ""))}
          keyboardType="numeric"
          placeholder="Minutos"
          placeholderTextColor="#8892a3"
          editable={!ativo} // não permite editar enquanto ativo
        />
        <Pressable style={styles.setButton} onPress={applyMinutos}>
          <Text style={styles.setButtonText}>Set</Text>
        </Pressable>
      </View>

      <View style={[styles.timeBox, displayStyle]}>
        <Text style={styles.timeText}>{formatTime(Math.max(0, segundosRestantes))}</Text>
      </View>

      <View style={styles.controlsRow}>
        <Pressable
          style={[styles.controlButton, ativo ? styles.disabledButton : styles.startButton]}
          onPress={iniciar}
          disabled={ativo}
        >
          <Text style={styles.controlText}>Iniciar</Text>
        </Pressable>

        <Pressable
          style={[styles.controlButton, !ativo ? styles.disabledButton : styles.pauseButton]}
          onPress={pausar}
          disabled={!ativo}
        >
          <Text style={styles.controlText}>Pausar</Text>
        </Pressable>

        <Pressable style={[styles.controlButton, styles.resetButton]} onPress={resetar}>
          <Text style={styles.controlText}>Resetar</Text>
        </Pressable>
      </View>

      <View style={styles.statsBox}>
        <Text style={styles.statText}>Sessões completas: {sessoesCompletas}</Text>
        <Text style={styles.statText}>
          Tempo total estudado: {formatDuration(totalSegundosEstudados)}
        </Text>
        <Text style={styles.smallNote}>
          (Ao completar, o tempo inicial configurado é somado aos estatísticos)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071029",
    padding: 20,
    justifyContent: "flex-start",
  },
  header: {
    color: "#e6f0ff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  input: {
    flex: 1,
    backgroundColor: "#0f2130",
    color: "#e6f0ff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#1f5a7a",
  },
  setButton: {
    marginLeft: 10,
    backgroundColor: "#01b4e4",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
  },
  setButtonText: {
    color: "#fff",
    fontWeight: "700",
  },
  timeBox: {
    marginTop: 8,
    marginBottom: 12,
    borderRadius: 12,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  timeNormal: {
    backgroundColor: "#0f2b3a",
  },
  timeDanger: {
    backgroundColor: "#6b1f2a", // tom avermelhado quando <60s
  },
  timeText: {
    color: "#fff",
    fontSize: 48,
    fontWeight: "800",
    letterSpacing: 2,
  },
  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  controlButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
    marginHorizontal: 6,
  },
  startButton: {
    backgroundColor: "#22c55e",
  },
  pauseButton: {
    backgroundColor: "#f59e0b",
  },
  resetButton: {
    backgroundColor: "#ef4444",
  },
  disabledButton: {
    backgroundColor: "#334155",
  },
  controlText: {
    color: "#fff",
    fontWeight: "700",
  },
  statsBox: {
    marginTop: 22,
    backgroundColor: "#071827",
    padding: 12,
    borderRadius: 10,
  },
  statText: {
    color: "#cfe9ff",
    fontWeight: "600",
    marginBottom: 6,
  },
  smallNote: {
    color: "#9fb6c9",
    marginTop: 8,
    fontSize: 12,
  },
});
