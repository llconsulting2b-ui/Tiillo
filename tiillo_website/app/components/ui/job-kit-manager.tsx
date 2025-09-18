'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  Wrench,
  Plus,
  Edit2,
  Trash2,
  Eye,
  ClipboardList,
  Layers,
  CheckCircle,
  ShieldCheck,
  Sparkles,
  RefreshCcw,
  Images,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import MediaLibrary from '@/components/ui/media-library';

interface JobKit {
  id: string;
  recruiterId: string;
  position: string;
  positionId?: string | null;
  title: string;
  description?: string | null;
  workspacePhotos: string[];
  toolsPhotos: string[];
  tasks: {
    daily: string[];
    weekly: string[];
    special: string[];
  };
  skills: {
    required: string[];
    preferred: string[];
  };
  requirements: {
    physical: string | null;
    languages: string[];
    seasonal: string | null;
  };
  equipment: {
    provided: string[];
    required: string[];
  };
  conditions: {
    workingHours: string | null;
    dresscode: string | null;
    trainingProvided: string | null;
    careerProgression: string | null;
    mentorship: boolean;
  };
  status: {
    isActive: boolean;
    isTemplate: boolean;
  };
  stats: {
    jobOffersCount: number;
  };
  recruiter?: {
    name: string | null;
    email: string | null;
  } | null;
  meta: {
    createdAt: string;
    updatedAt: string;
  };
}

interface JobKitManagerProps {
  recruiterId: string;
}

type MediaContext = 'workspace' | 'tools';

type JobKitFormState = {
  position: string;
  title: string;
  description: string;
  workspacePhotos: string[];
  toolsPhotos: string[];
  dailyTasks: string;
  weeklyTasks: string;
  specialTasks: string;
  requiredSkills: string;
  preferredSkills: string;
  physicalRequirements: string;
  workingHours: string;
  dresscode: string;
  providedEquipment: string;
  requiredEquipment: string;
  trainingProvided: string;
  careerProgression: string;
  mentorship: boolean;
  seasonalRequirements: string;
  languageRequirements: string;
  isTemplate: boolean;
  isActive: boolean;
};

const emptyForm: JobKitFormState = {
  position: '',
  title: '',
  description: '',
  workspacePhotos: [],
  toolsPhotos: [],
  dailyTasks: '',
  weeklyTasks: '',
  specialTasks: '',
  requiredSkills: '',
  preferredSkills: '',
  physicalRequirements: '',
  workingHours: '',
  dresscode: '',
  providedEquipment: '',
  requiredEquipment: '',
  trainingProvided: '',
  careerProgression: '',
  mentorship: false,
  seasonalRequirements: '',
  languageRequirements: '',
  isTemplate: false,
  isActive: true,
};

const parseMultiline = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);

const sortKits = (kits: JobKit[]) =>
  [...kits].sort(
    (a, b) =>
      new Date(b.meta.updatedAt).getTime() - new Date(a.meta.updatedAt).getTime()
  );

export default function JobKitManager({ recruiterId }: JobKitManagerProps) {
  const [jobKits, setJobKits] = useState<JobKit[]>([]);
  const [templates, setTemplates] = useState<JobKit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [mediaContext, setMediaContext] = useState<MediaContext>('workspace');
  const [form, setForm] = useState<JobKitFormState>(emptyForm);
  const [editingKit, setEditingKit] = useState<JobKit | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [kitToDelete, setKitToDelete] = useState<JobKit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [processingKitId, setProcessingKitId] = useState<string | null>(null);

  useEffect(() => {
    loadJobKits();
    loadTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recruiterId]);

  const stats = useMemo(() => {
    const active = jobKits.filter((kit) => kit.status.isActive).length;
    const inactive = jobKits.length - active;
    const offers = jobKits.reduce((acc, kit) => acc + (kit.stats.jobOffersCount || 0), 0);

    return { active, inactive, offers };
  }, [jobKits]);

  const loadJobKits = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/job-kits?recruiterId=${recruiterId}&includeInactive=true`);
      if (!response.ok) {
        throw new Error('Erreur API');
      }
      const data = await response.json();
      setJobKits(sortKits(data.jobKits ?? []));
    } catch (error) {
      console.error('Erreur chargement job kits:', error);
      toast.error('Impossible de charger vos kits de poste');
    } finally {
      setIsLoading(false);
    }
  };

  const loadTemplates = async () => {
    try {
      setIsLoadingTemplates(true);
      const response = await fetch('/api/job-kits?isTemplate=true');
      if (!response.ok) {
        throw new Error('Erreur API');
      }
      const data = await response.json();
      setTemplates(sortKits(data.jobKits ?? []));
    } catch (error) {
      console.error('Erreur chargement templates job kits:', error);
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const closeFormDialog = () => {
    setShowFormDialog(false);
    setEditingKit(null);
    setForm(emptyForm);
  };

  const openCreateForm = () => {
    setEditingKit(null);
    setForm({ ...emptyForm, isActive: true, isTemplate: false });
    setShowFormDialog(true);
  };

  const openEditForm = (kit: JobKit) => {
    setEditingKit(kit);
    setForm({
      position: kit.position ?? '',
      title: kit.title ?? '',
      description: kit.description ?? '',
      workspacePhotos: kit.workspacePhotos ?? [],
      toolsPhotos: kit.toolsPhotos ?? [],
      dailyTasks: (kit.tasks.daily || []).join('\n'),
      weeklyTasks: (kit.tasks.weekly || []).join('\n'),
      specialTasks: (kit.tasks.special || []).join('\n'),
      requiredSkills: (kit.skills.required || []).join('\n'),
      preferredSkills: (kit.skills.preferred || []).join('\n'),
      physicalRequirements: kit.requirements.physical ?? '',
      workingHours: kit.conditions.workingHours ?? '',
      dresscode: kit.conditions.dresscode ?? '',
      providedEquipment: (kit.equipment.provided || []).join('\n'),
      requiredEquipment: (kit.equipment.required || []).join('\n'),
      trainingProvided: kit.conditions.trainingProvided ?? '',
      careerProgression: kit.conditions.careerProgression ?? '',
      mentorship: kit.conditions.mentorship ?? false,
      seasonalRequirements: kit.requirements.seasonal ?? '',
      languageRequirements: (kit.requirements.languages || []).join('\n'),
      isTemplate: kit.status.isTemplate ?? false,
      isActive: kit.status.isActive ?? true,
    });
    setShowFormDialog(true);
  };

  const handleUseTemplate = (template: JobKit) => {
    setEditingKit(null);
    setForm({
      position: template.position ?? '',
      title: `${template.title ?? 'Nouveau kit'} (copie)`,
      description: template.description ?? '',
      workspacePhotos: template.workspacePhotos ?? [],
      toolsPhotos: template.toolsPhotos ?? [],
      dailyTasks: (template.tasks.daily || []).join('\n'),
      weeklyTasks: (template.tasks.weekly || []).join('\n'),
      specialTasks: (template.tasks.special || []).join('\n'),
      requiredSkills: (template.skills.required || []).join('\n'),
      preferredSkills: (template.skills.preferred || []).join('\n'),
      physicalRequirements: template.requirements.physical ?? '',
      workingHours: template.conditions.workingHours ?? '',
      dresscode: template.conditions.dresscode ?? '',
      providedEquipment: (template.equipment.provided || []).join('\n'),
      requiredEquipment: (template.equipment.required || []).join('\n'),
      trainingProvided: template.conditions.trainingProvided ?? '',
      careerProgression: template.conditions.careerProgression ?? '',
      mentorship: template.conditions.mentorship ?? false,
      seasonalRequirements: template.requirements.seasonal ?? '',
      languageRequirements: (template.requirements.languages || []).join('\n'),
      isTemplate: false,
      isActive: true,
    });
    setShowFormDialog(true);
  };

  const handlePhotoRemove = (type: MediaContext, index: number) => {
    setForm((prev) => {
      const key = type === 'workspace' ? 'workspacePhotos' : 'toolsPhotos';
      const updated = [...prev[key]];
      updated.splice(index, 1);
      return { ...prev, [key]: updated } as JobKitFormState;
    });
  };

  const handleMediaSelect = (url: string) => {
    setForm((prev) => {
      const key = mediaContext === 'workspace' ? 'workspacePhotos' : 'toolsPhotos';
      if (prev[key].includes(url)) {
        return prev;
      }
      return { ...prev, [key]: [...prev[key], url] } as JobKitFormState;
    });
    setShowMediaLibrary(false);
  };

  const buildPayload = () => ({
    recruiterId,
    position: form.position.trim(),
    title: form.title.trim(),
    description: form.description.trim() || null,
    workspacePhotos: form.workspacePhotos,
    toolsPhotos: form.toolsPhotos,
    dailyTasks: parseMultiline(form.dailyTasks),
    weeklyTasks: parseMultiline(form.weeklyTasks),
    specialTasks: parseMultiline(form.specialTasks),
    requiredSkills: parseMultiline(form.requiredSkills),
    preferredSkills: parseMultiline(form.preferredSkills),
    physicalRequirements: form.physicalRequirements.trim() || null,
    workingHours: form.workingHours.trim() || null,
    dresscode: form.dresscode.trim() || null,
    providedEquipment: parseMultiline(form.providedEquipment),
    requiredEquipment: parseMultiline(form.requiredEquipment),
    trainingProvided: form.trainingProvided.trim() || null,
    careerProgression: form.careerProgression.trim() || null,
    mentorship: form.mentorship,
    seasonalRequirements: form.seasonalRequirements.trim() || null,
    languageRequirements: parseMultiline(form.languageRequirements),
    isTemplate: form.isTemplate,
    isActive: form.isActive,
  });

  const handleSubmit = async () => {
    if (!form.position.trim() || !form.title.trim()) {
      toast.error('Merci de renseigner le poste et le titre du kit.');
      return;
    }

    if (form.workspacePhotos.length < 2) {
      toast.error('Ajoutez au moins deux photos de l\'espace de travail.');
      return;
    }

    if (form.toolsPhotos.length < 1) {
      toast.error('Ajoutez au moins une photo des outils.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = buildPayload();
      const url = editingKit ? `/api/job-kits/${editingKit.id}` : '/api/job-kits';
      const method = editingKit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.message || 'Erreur lors de l\'enregistrement du kit');
      }

      const data = await response.json();
      const savedKit: JobKit | null = data.jobKit;

      if (savedKit) {
        setJobKits((prev) => {
          const updated = editingKit
            ? prev.map((kit) => (kit.id === savedKit.id ? savedKit : kit))
            : [savedKit, ...prev];
          return sortKits(updated);
        });
      }

      toast.success(
        editingKit ? 'Kit de poste mis à jour' : 'Kit de poste créé'
      );
      closeFormDialog();
    } catch (error) {
      console.error('Erreur soumission job kit:', error);
      toast.error(
        error instanceof Error ? error.message : 'Impossible d\'enregistrer le kit'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (kit: JobKit, nextState: boolean) => {
    try {
      setProcessingKitId(kit.id);
      const response = await fetch(`/api/job-kits/${kit.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ recruiterId, isActive: nextState }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.message || 'Erreur mise à jour statut');
      }

      const data = await response.json();
      const updatedKit: JobKit | null = data.jobKit;
      if (updatedKit) {
        setJobKits((prev) => sortKits(prev.map((item) => (item.id === kit.id ? updatedKit : item))));
      }

      toast.success(`Kit ${nextState ? 'activé' : 'désactivé'}`);
    } catch (error) {
      console.error('Erreur toggle job kit:', error);
      toast.error(
        error instanceof Error ? error.message : 'Impossible de mettre à jour le statut'
      );
    } finally {
      setProcessingKitId(null);
    }
  };

  const confirmDelete = async () => {
    if (!kitToDelete) return;
    try {
      setIsDeleting(true);
      const response = await fetch(
        `/api/job-kits/${kitToDelete.id}?recruiterId=${recruiterId}`,
        { method: 'DELETE' }
      );
      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.message || 'Erreur lors de la suppression');
      }
      setJobKits((prev) => prev.filter((kit) => kit.id !== kitToDelete.id));
      toast.success('Kit supprimé');
      setKitToDelete(null);
    } catch (error) {
      console.error('Erreur suppression job kit:', error);
      toast.error(
        error instanceof Error ? error.message : 'Impossible de supprimer ce kit'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const renderPhotoList = (type: MediaContext, photos: string[]) => (
    <div className="flex flex-wrap gap-3">
      {photos.map((photo, index) => (
        <div
          key={`${photo}-${index}`}
          className="relative h-24 w-32 overflow-hidden rounded-lg border"
        >
          <Image
            src={photo}
            alt={type === 'workspace' ? 'Photo espace de travail' : 'Photo outils'}
            fill
            sizes="128px"
            className="object-cover"
            unoptimized
          />
          <Button
            type="button"
            size="icon"
            variant="secondary"
            className="absolute right-1 top-1 h-7 w-7 rounded-full"
            onClick={() => handlePhotoRemove(type, index)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setMediaContext(type);
          setShowMediaLibrary(true);
        }}
        className="h-24 w-32 flex-col items-center justify-center gap-2"
      >
        <Images className="h-5 w-5" />
        <span className="text-xs font-medium">
          Ajouter {type === 'workspace' ? 'un espace' : 'un outil'}
        </span>
      </Button>
    </div>
  );

  const TemplateCards = () => {
    if (isLoadingTemplates) {
      return (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Card key={item} className="p-4">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="mt-3 h-3 w-full" />
              <Skeleton className="mt-2 h-3 w-2/3" />
              <Skeleton className="mt-4 h-9 w-full" />
            </Card>
          ))}
        </div>
      );
    }

    if (!templates.length) {
      return (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Aucun template disponible pour le moment.
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((template) => (
          <Card key={template.id} className="flex flex-col justify-between">
            <CardHeader className="space-y-2">
              <CardTitle className="text-lg">{template.title}</CardTitle>
              <CardDescription>{template.position}</CardDescription>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Template officiel
                </Badge>
                <Badge variant="outline">
                  {template.skills.required.length} compétences clés
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p className="line-clamp-3">
                {template.description || 'Template prêt à l\'emploi pour démarrer rapidement.'}
              </p>
              <Button onClick={() => handleUseTemplate(template)}>Utiliser ce template</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Wrench className="h-6 w-6 text-primary" />
              Kits de poste
            </CardTitle>
            <CardDescription>
              Structurez vos offres avec des dossiers complets sur les missions, les outils et les conditions de travail.
            </CardDescription>
          </div>
          <Button onClick={openCreateForm}>
            <Plus className="mr-2 h-4 w-4" />
            Nouveau kit
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4 text-green-600" /> Kits actifs
              </div>
              <div className="mt-2 text-2xl font-semibold">{stats.active}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCcw className="h-4 w-4 text-amber-500" /> Kits en pause
              </div>
              <div className="mt-2 text-2xl font-semibold">{stats.inactive}</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Layers className="h-4 w-4 text-primary" /> Offres associées
              </div>
              <div className="mt-2 text-2xl font-semibold">{stats.offers}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Vos kits</h2>
          {!isLoading && jobKits.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {jobKits.length} kit{jobKits.length > 1 ? 's' : ''} enregistrés
            </span>
          )}
        </div>
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Card key={item} className="overflow-hidden">
                <Skeleton className="h-40 w-full" />
                <CardContent className="space-y-3 pt-6">
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-9 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : jobKits.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center space-y-4 py-12 text-center">
              <div className="rounded-full bg-primary/10 p-4 text-primary">
                <Wrench className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">Créez votre premier kit</h3>
                <p className="max-w-xl text-sm text-muted-foreground">
                  Un kit de poste bien préparé facilite la compréhension du poste par les candidats et accélère la création d'offres.
                </p>
              </div>
              <Button onClick={openCreateForm}>
                <Plus className="mr-2 h-4 w-4" />
                Commencer
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {jobKits.map((kit) => (
              <Card key={kit.id} className="overflow-hidden">
                {kit.workspacePhotos?.[0] ? (
                  <div className="relative h-40 w-full">
                    <Image
                      src={kit.workspacePhotos[0]}
                      alt={`Espace de travail ${kit.title}`}
                      fill
                      sizes="400px"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="flex h-40 w-full items-center justify-center bg-muted/40 text-muted-foreground">
                    <Images className="h-8 w-8" />
                  </div>
                )}
                <CardContent className="space-y-4 pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">{kit.title}</h3>
                      <p className="text-sm text-muted-foreground">{kit.position}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={kit.status.isActive ? 'default' : 'secondary'}>
                        {kit.status.isActive ? 'Actif' : 'En pause'}
                      </Badge>
                      {kit.status.isTemplate && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" /> Template
                        </Badge>
                      )}
                    </div>
                  </div>

                  {kit.description && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {kit.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <ClipboardList className="h-4 w-4 text-primary" />
                      {kit.tasks.daily.length} tâches quotidiennes
                    </div>
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-primary" />
                      {kit.skills.required.length} compétences clés
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {kit.skills.required.slice(0, 4).map((skill) => (
                      <Badge key={skill} variant="outline">
                        {skill}
                      </Badge>
                    ))}
                    {kit.skills.required.length > 4 && (
                      <Badge variant="secondary">
                        +{kit.skills.required.length - 4}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      Mis à jour {formatDistanceToNow(new Date(kit.meta.updatedAt), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </span>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={kit.status.isActive}
                        onCheckedChange={(checked) => handleToggleActive(kit, checked)}
                        disabled={processingKitId === kit.id}
                      />
                      <span>{kit.status.isActive ? 'Actif' : 'En pause'}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditForm(kit)}
                    >
                      <Edit2 className="mr-2 h-4 w-4" />
                      Éditer
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUseTemplate(kit)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Dupliquer
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setKitToDelete(kit)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Supprimer
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Templates prêts à l'emploi</h2>
          <p className="text-sm text-muted-foreground">
            Inspirez-vous de nos kits standards pour gagner du temps.
          </p>
        </div>
        <TemplateCards />
      </section>

      <Dialog open={showFormDialog} onOpenChange={(open) => (open ? setShowFormDialog(true) : closeFormDialog())}>
        <DialogContent className="max-h-[90vh] w-full max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingKit ? 'Modifier le kit de poste' : 'Créer un kit de poste'}
            </DialogTitle>
            <DialogDescription>
              Complétez les informations pour documenter précisément le poste et son environnement.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <section className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Intitulé du poste *</Label>
                <Input
                  value={form.position}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, position: event.target.value }))
                  }
                  placeholder="Ex: Chef(fe) de rang"
                />
              </div>
              <div className="space-y-2">
                <Label>Titre du kit *</Label>
                <Input
                  value={form.title}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder="Ex: Kit d'intégration - Chef de rang"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                  rows={4}
                  placeholder="Présentez le contexte du poste et les attentes principales."
                />
              </div>
            </section>

            <section className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold">Photos du poste</h3>
                <p className="text-xs text-muted-foreground">
                  Minimum 2 photos de l'espace de travail et 1 photo des outils fournis.
                </p>
              </div>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Poste de travail *</Label>
                  {renderPhotoList('workspace', form.workspacePhotos)}
                </div>
                <div className="space-y-2">
                  <Label>Outils & équipements *</Label>
                  {renderPhotoList('tools', form.toolsPhotos)}
                </div>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Tâches quotidiennes</Label>
                <Textarea
                  value={form.dailyTasks}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, dailyTasks: event.target.value }))
                  }
                  rows={5}
                  placeholder="Une tâche par ligne"
                />
              </div>
              <div className="space-y-2">
                <Label>Tâches hebdomadaires</Label>
                <Textarea
                  value={form.weeklyTasks}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, weeklyTasks: event.target.value }))
                  }
                  rows={5}
                  placeholder="Une tâche par ligne"
                />
              </div>
              <div className="space-y-2">
                <Label>Missions exceptionnelles</Label>
                <Textarea
                  value={form.specialTasks}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, specialTasks: event.target.value }))
                  }
                  rows={5}
                  placeholder="Une tâche par ligne"
                />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Compétences indispensables</Label>
                <Textarea
                  value={form.requiredSkills}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, requiredSkills: event.target.value }))
                  }
                  rows={4}
                  placeholder="Une compétence par ligne"
                />
              </div>
              <div className="space-y-2">
                <Label>Compétences appréciées</Label>
                <Textarea
                  value={form.preferredSkills}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, preferredSkills: event.target.value }))
                  }
                  rows={4}
                  placeholder="Une compétence par ligne"
                />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Conditions de travail</Label>
                <Textarea
                  value={form.workingHours}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, workingHours: event.target.value }))
                  }
                  rows={3}
                  placeholder="Horaires, rythme, saisonnalité..."
                />
              </div>
              <div className="space-y-2">
                <Label>Tenue / Dress code</Label>
                <Textarea
                  value={form.dresscode}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, dresscode: event.target.value }))
                  }
                  rows={3}
                  placeholder="Uniforme, EPI, recommandations..."
                />
              </div>
              <div className="space-y-2">
                <Label>Équipements fournis</Label>
                <Textarea
                  value={form.providedEquipment}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, providedEquipment: event.target.value }))
                  }
                  rows={3}
                  placeholder="Un élément par ligne"
                />
              </div>
              <div className="space-y-2">
                <Label>Équipements à prévoir</Label>
                <Textarea
                  value={form.requiredEquipment}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, requiredEquipment: event.target.value }))
                  }
                  rows={3}
                  placeholder="Un élément par ligne"
                />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Formation & accompagnement</Label>
                <Textarea
                  value={form.trainingProvided}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, trainingProvided: event.target.value }))
                  }
                  rows={3}
                  placeholder="Précisez les formations proposées"
                />
              </div>
              <div className="space-y-2">
                <Label>Évolution possible</Label>
                <Textarea
                  value={form.careerProgression}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, careerProgression: event.target.value }))
                  }
                  rows={3}
                  placeholder="Plan de carrière, passerelles..."
                />
              </div>
              <div className="space-y-2">
                <Label>Contraintes physiques</Label>
                <Textarea
                  value={form.physicalRequirements}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, physicalRequirements: event.target.value }))
                  }
                  rows={3}
                  placeholder="Port de charge, station debout..."
                />
              </div>
              <div className="space-y-2">
                <Label>Langues requises</Label>
                <Textarea
                  value={form.languageRequirements}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, languageRequirements: event.target.value }))
                  }
                  rows={3}
                  placeholder="Une langue par ligne"
                />
              </div>
              <div className="space-y-2">
                <Label>Contraintes saisonnières</Label>
                <Textarea
                  value={form.seasonalRequirements}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, seasonalRequirements: event.target.value }))
                  }
                  rows={3}
                  placeholder="Ex: disponibilité été, périodes fortes..."
                />
              </div>
              <div className="flex items-center justify-between rounded-md border p-4">
                <div>
                  <Label>Mentorat / parrainage</Label>
                  <p className="text-xs text-muted-foreground">
                    Un membre de l'équipe accompagne le nouveau collaborateur.
                  </p>
                </div>
                <Switch
                  checked={form.mentorship}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, mentorship: checked }))
                  }
                />
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between rounded-md border p-4">
                <div>
                  <Label>Enregistrer comme template</Label>
                  <p className="text-xs text-muted-foreground">
                    Partageable avec vos équipes pour réutilisation.
                  </p>
                </div>
                <Switch
                  checked={form.isTemplate}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isTemplate: checked }))
                  }
                />
              </div>
              <div className="flex items-center justify-between rounded-md border p-4">
                <div>
                  <Label>Statut du kit</Label>
                  <p className="text-xs text-muted-foreground">
                    Définissez si le kit est utilisable immédiatement.
                  </p>
                </div>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isActive: checked }))
                  }
                />
              </div>
            </section>
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={closeFormDialog}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting
                ? 'Enregistrement...'
                : editingKit
                ? 'Enregistrer les modifications'
                : 'Créer le kit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showMediaLibrary} onOpenChange={setShowMediaLibrary}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Sélectionner des médias</DialogTitle>
            <DialogDescription>
              Choisissez des visuels depuis votre médiathèque {mediaContext === 'workspace' ? 'pour illustrer l\'espace de travail' : 'pour présenter les outils fournis'}.
            </DialogDescription>
          </DialogHeader>
          <MediaLibrary
            recruiterId={recruiterId}
            selectionMode
            categoryFilter={mediaContext === 'workspace' ? 'workspace' : 'other'}
            onSelectMedia={(media) => handleMediaSelect(media.url)}
          />
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(kitToDelete)} onOpenChange={(open) => !open && setKitToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce kit de poste&nbsp;?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible et supprimera également les liens avec vos offres d'emploi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
