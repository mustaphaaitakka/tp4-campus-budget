import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'toutes' | 'attente';

const BUDGET = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

const DEPENSES_INITIALES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(DEPENSES_INITIALES);
  const [libelle_saisie, setLibelle] = useState('');
  const [montant_saisie, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Vie');
  const [message, setMessage] = useState('');
  const [editId, setEditId] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('toutes');

  function reinitialiserFormulaire() {
    setLibelle('');
    setMontant('');
    setCategorie('Vie');
    setEditId(null);
  }

  function ajouter() {
    const libelle = libelle_saisie.trim();
    if(libelle.length === 0){
      setMessage("Entrer une libelle correct")
      return;
    };
    const valeur = montant_saisie.trim().replace(',', '.');
    const montant = Number(valeur);
    const decimales = valeur.includes('.') ? valeur.split('.')[1].length : 0;

    if (decimales > 2) {
      setMessage('Le montant est limité à deux chiffres après la virgule.');
      return;
    }
    if(montant === 0 || Number.isNaN(montant) || montant < 0|| montant > BUDGET){
      setMessage("invalide montant")
      return;
    };
    if (editId !== null) {
      setDepenses((avant) =>
        avant.map((d) =>
          d.id === editId ? { ...d, libelle, montant, categorie } : d,
        ),
      );
      setMessage('Dépense modifiée.');
    } else {
      setDepenses((avant) => {
        const id = avant.reduce((max, t) => Math.max(max, t.id), 0) + 1;
        return [...avant, {id, libelle, montant, categorie, validee: false }];
      });
      setMessage('Dépense ajoutée.');
    }
    reinitialiserFormulaire();
  }
const nombre = depenses.length;
const total = depenses.reduce((somme, d) => somme + d.montant, 0);
const valide = depenses
  .filter((d) => d.validee)
  .reduce((somme, d) => somme + d.montant, 0);
const attente = total - valide;
const reste = BUDGET - total;

let texteBudget;
if (reste >= 0) {
  texteBudget = `Budget restant : ${reste} MAD`;
} else {
  texteBudget = `Budget dépassé de ${-reste} MAD`;
}

const visibles =
  filtre === 'attente' ? depenses.filter((d) => !d.validee) : depenses;

function changerStatut(id: number) {
  setDepenses((avant) =>
    avant.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d)),
  );
  setMessage('Statut mis à jour.');
}

  function supprimer(id: number) {
  setDepenses((avant) => avant.filter((d) => d.id !== id));
  if (id === editId) {
    reinitialiserFormulaire();
  }
  setMessage('Dépense supprimée.');
}

  function modifier(id: number) {
    const d = depenses.find((x) => x.id === id);
    if (!d) return;
    setEditId(d.id);
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setMessage('Mode modification.');
  }

  function annuler() {
    reinitialiserFormulaire();
    setMessage('Modification annulée.');
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={visibles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.titreCarte}>
              {item.libelle} : {item.montant} MAD
            </Text>
            <Text style={styles.detail}>
              {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
            </Text>
            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => changerStatut(item.id)}
                style={styles.boutonClair}
              >
                <Text style={styles.texteClair}>Valider</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => modifier(item.id)}
                style={styles.boutonClair}
              >
                <Text style={styles.texteClair}>Modifier</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => supprimer(item.id)}
                style={styles.boutonClair}
              >
                <Text style={styles.texteClair}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

            <View style={styles.resume}>
              <Text style={styles.compteur}>
                {nombre} dépense{nombre > 1 ? 's' : ''} · Total : {total} MAD
              </Text>
              <Text style={styles.statLigne}>Validé : {valide} MAD</Text>
              <Text style={styles.statLigne}>En attente : {attente} MAD</Text>
              <Text style={reste >= 0 ? styles.budgetOk : styles.budgetDepasse}>
                   {texteBudget}
              </Text>
           </View>

            <TextInput
              accessibilityLabel="Libellé de la dépense"
              placeholder="Libellé"
              value={libelle_saisie}
              onChangeText={setLibelle}
              style={styles.champ}
            />
            <TextInput
              accessibilityLabel="Montant de la dépense"
              placeholder="Montant en MAD"
              value={montant_saisie}
              onChangeText={setMontant}
              keyboardType="decimal-pad"
              style={styles.champ}
            />
             <View style={styles.actions}>
              {CATEGORIES .map((c) => (
                <Pressable
                  key={c}
                  accessibilityRole="button"
                  accessibilityLabel={`Catégorie ${c}`}
                  onPress={() => setCategorie(c)}
                  style={[
                    styles.boutonClair,
                    categorie === c && styles.boutonActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.texteClair,
                      categorie === c && styles.texteActif,
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={ajouter}
              style={styles.bouton}
            >
              <Text style={styles.texteBouton}>
                {editId !== null ? 'Enregistrer' : 'Ajouter'}
              </Text>
            </Pressable>

            {editId !== null && (
              <Pressable
                accessibilityRole="button"
                onPress={annuler}
                style={[styles.boutonClair, { marginTop: 8, marginRight: 0 }]}
              >
                <Text style={[styles.texteClair, { textAlign: 'center' }]}>
                  Annuler
                </Text>
              </Pressable>
            )}

            {message.length > 0 && (
              <Text style={styles.message}>{message}</Text>
            )}

            <View style={[styles.actions, { marginTop: 14 }]}>
              {(['toutes', 'attente'] as Filtre[]).map((f) => (
                <Pressable
                  key={f}
                  accessibilityRole="button"
                  onPress={() => setFiltre(f)}
                  style={[
                    styles.boutonClair,
                    filtre === f && styles.boutonActif,
                  ]}
                >
                  <Text
                    style={[
                      styles.texteClair,
                      filtre === f && styles.texteActif,
                    ]}
                  >
                    {f === 'toutes' ? 'Toutes' : 'En attente'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>
            {nombre === 0
              ? 'Aucune dépense pour le moment.'
              : 'Aucune dépense en attente.'}
          </Text>
        }
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F2F7FD', paddingTop: 45 },
  contenu: { paddingHorizontal: 18, paddingBottom: 32 },
  entete: { marginBottom: 14 },
  titre: { fontSize: 27, fontWeight: '700', color: '#00235C' },
  sousTitre: { fontSize: 15, color: '#566278', marginBottom: 16 },
  champ: {
    borderWidth: 1, borderColor: '#B8CEE8', borderRadius: 9,
    backgroundColor: 'white', paddingHorizontal: 13,
    paddingVertical: 12, fontSize: 16, color: '#00235C',
    marginBottom: 10,
  },
  bouton: {
    backgroundColor: '#003796', borderRadius: 9,
    paddingVertical: 12, alignItems: 'center',
  },
  texteBouton: { color: 'white', fontSize: 16, fontWeight: '700' },
  message: { color: '#8C4D00', marginTop: 8, fontSize: 13 },
  carte: {
    backgroundColor: 'white', borderRadius: 11, padding: 14,
    marginBottom: 11, borderWidth: 1, borderColor: '#DAE6F5',
  },
  titreCarte: { fontSize: 17, color: '#00235C', fontWeight: '700', marginBottom: 4 },
  detail: { color: '#566278', marginBottom: 9 },
  actions: { flexDirection: 'row', flexWrap: 'wrap' },
  boutonClair: {
    backgroundColor: '#E7F0FF', borderRadius: 7,
    paddingHorizontal: 11, paddingVertical: 8,
    marginRight: 9, marginBottom: 6,
  },
  texteClair: { color: '#003796', fontWeight: '600' },
  vide: { textAlign: 'center', color: '#566278', marginTop: 25 },
  boutonActif: { backgroundColor: '#003796' },

  texteActif: { color: 'white' },
  resume: {
  backgroundColor: '#E7F0FF', borderRadius: 9,
  padding: 12, marginBottom: 14,
},
  compteur: { color: '#00235C', fontWeight: '700', fontSize: 16 },
  statLigne: { color: '#00235C', marginTop: 3, fontSize: 14 },
  budgetOk: { color: '#167049', fontWeight: '700', marginTop: 6 },
  budgetDepasse: { color: '#B3261E', fontWeight: '700', marginTop: 6 },
});