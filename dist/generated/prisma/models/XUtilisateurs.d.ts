import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type XUtilisateursModel = runtime.Types.Result.DefaultSelection<Prisma.$XUtilisateursPayload>;
export type AggregateXUtilisateurs = {
    _count: XUtilisateursCountAggregateOutputType | null;
    _avg: XUtilisateursAvgAggregateOutputType | null;
    _sum: XUtilisateursSumAggregateOutputType | null;
    _min: XUtilisateursMinAggregateOutputType | null;
    _max: XUtilisateursMaxAggregateOutputType | null;
};
export type XUtilisateursAvgAggregateOutputType = {
    ID4DUtilisateur: number | null;
};
export type XUtilisateursSumAggregateOutputType = {
    ID4DUtilisateur: number | null;
};
export type XUtilisateursMinAggregateOutputType = {
    PK_UUID: string | null;
    Nom: string | null;
    Prenom: string | null;
    Initiales: string | null;
    Passoire: string | null;
    Anniversaire: string | null;
    Mec: boolean | null;
    NomJeuneFille: string | null;
    Email: string | null;
    MotsClefs: string | null;
    ID4DUtilisateur: number | null;
    AccesStructure: boolean | null;
};
export type XUtilisateursMaxAggregateOutputType = {
    PK_UUID: string | null;
    Nom: string | null;
    Prenom: string | null;
    Initiales: string | null;
    Passoire: string | null;
    Anniversaire: string | null;
    Mec: boolean | null;
    NomJeuneFille: string | null;
    Email: string | null;
    MotsClefs: string | null;
    ID4DUtilisateur: number | null;
    AccesStructure: boolean | null;
};
export type XUtilisateursCountAggregateOutputType = {
    PK_UUID: number;
    Nom: number;
    Prenom: number;
    Initiales: number;
    Passoire: number;
    Anniversaire: number;
    Mec: number;
    NomJeuneFille: number;
    Email: number;
    MotsClefs: number;
    ID4DUtilisateur: number;
    AccesStructure: number;
    _all: number;
};
export type XUtilisateursAvgAggregateInputType = {
    ID4DUtilisateur?: true;
};
export type XUtilisateursSumAggregateInputType = {
    ID4DUtilisateur?: true;
};
export type XUtilisateursMinAggregateInputType = {
    PK_UUID?: true;
    Nom?: true;
    Prenom?: true;
    Initiales?: true;
    Passoire?: true;
    Anniversaire?: true;
    Mec?: true;
    NomJeuneFille?: true;
    Email?: true;
    MotsClefs?: true;
    ID4DUtilisateur?: true;
    AccesStructure?: true;
};
export type XUtilisateursMaxAggregateInputType = {
    PK_UUID?: true;
    Nom?: true;
    Prenom?: true;
    Initiales?: true;
    Passoire?: true;
    Anniversaire?: true;
    Mec?: true;
    NomJeuneFille?: true;
    Email?: true;
    MotsClefs?: true;
    ID4DUtilisateur?: true;
    AccesStructure?: true;
};
export type XUtilisateursCountAggregateInputType = {
    PK_UUID?: true;
    Nom?: true;
    Prenom?: true;
    Initiales?: true;
    Passoire?: true;
    Anniversaire?: true;
    Mec?: true;
    NomJeuneFille?: true;
    Email?: true;
    MotsClefs?: true;
    ID4DUtilisateur?: true;
    AccesStructure?: true;
    _all?: true;
};
export type XUtilisateursAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XUtilisateursWhereInput;
    orderBy?: Prisma.XUtilisateursOrderByWithRelationInput | Prisma.XUtilisateursOrderByWithRelationInput[];
    cursor?: Prisma.XUtilisateursWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | XUtilisateursCountAggregateInputType;
    _avg?: XUtilisateursAvgAggregateInputType;
    _sum?: XUtilisateursSumAggregateInputType;
    _min?: XUtilisateursMinAggregateInputType;
    _max?: XUtilisateursMaxAggregateInputType;
};
export type GetXUtilisateursAggregateType<T extends XUtilisateursAggregateArgs> = {
    [P in keyof T & keyof AggregateXUtilisateurs]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateXUtilisateurs[P]> : Prisma.GetScalarType<T[P], AggregateXUtilisateurs[P]>;
};
export type XUtilisateursGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XUtilisateursWhereInput;
    orderBy?: Prisma.XUtilisateursOrderByWithAggregationInput | Prisma.XUtilisateursOrderByWithAggregationInput[];
    by: Prisma.XUtilisateursScalarFieldEnum[] | Prisma.XUtilisateursScalarFieldEnum;
    having?: Prisma.XUtilisateursScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: XUtilisateursCountAggregateInputType | true;
    _avg?: XUtilisateursAvgAggregateInputType;
    _sum?: XUtilisateursSumAggregateInputType;
    _min?: XUtilisateursMinAggregateInputType;
    _max?: XUtilisateursMaxAggregateInputType;
};
export type XUtilisateursGroupByOutputType = {
    PK_UUID: string;
    Nom: string;
    Prenom: string;
    Initiales: string;
    Passoire: string;
    Anniversaire: string;
    Mec: boolean;
    NomJeuneFille: string;
    Email: string;
    MotsClefs: string | null;
    ID4DUtilisateur: number;
    AccesStructure: boolean;
    _count: XUtilisateursCountAggregateOutputType | null;
    _avg: XUtilisateursAvgAggregateOutputType | null;
    _sum: XUtilisateursSumAggregateOutputType | null;
    _min: XUtilisateursMinAggregateOutputType | null;
    _max: XUtilisateursMaxAggregateOutputType | null;
};
export type GetXUtilisateursGroupByPayload<T extends XUtilisateursGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<XUtilisateursGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof XUtilisateursGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], XUtilisateursGroupByOutputType[P]> : Prisma.GetScalarType<T[P], XUtilisateursGroupByOutputType[P]>;
}>>;
export type XUtilisateursWhereInput = {
    AND?: Prisma.XUtilisateursWhereInput | Prisma.XUtilisateursWhereInput[];
    OR?: Prisma.XUtilisateursWhereInput[];
    NOT?: Prisma.XUtilisateursWhereInput | Prisma.XUtilisateursWhereInput[];
    PK_UUID?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Nom?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Prenom?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Initiales?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Passoire?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Anniversaire?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Mec?: Prisma.BoolFilter<"XUtilisateurs"> | boolean;
    NomJeuneFille?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Email?: Prisma.StringFilter<"XUtilisateurs"> | string;
    MotsClefs?: Prisma.StringNullableFilter<"XUtilisateurs"> | string | null;
    ID4DUtilisateur?: Prisma.IntFilter<"XUtilisateurs"> | number;
    AccesStructure?: Prisma.BoolFilter<"XUtilisateurs"> | boolean;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsListRelationFilter;
};
export type XUtilisateursOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Initiales?: Prisma.SortOrder;
    Passoire?: Prisma.SortOrder;
    Anniversaire?: Prisma.SortOrder;
    Mec?: Prisma.SortOrder;
    NomJeuneFille?: Prisma.SortOrder;
    Email?: Prisma.SortOrder;
    MotsClefs?: Prisma.SortOrderInput | Prisma.SortOrder;
    ID4DUtilisateur?: Prisma.SortOrder;
    AccesStructure?: Prisma.SortOrder;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsOrderByRelationAggregateInput;
};
export type XUtilisateursWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    Initiales?: string;
    AND?: Prisma.XUtilisateursWhereInput | Prisma.XUtilisateursWhereInput[];
    OR?: Prisma.XUtilisateursWhereInput[];
    NOT?: Prisma.XUtilisateursWhereInput | Prisma.XUtilisateursWhereInput[];
    Nom?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Prenom?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Passoire?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Anniversaire?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Mec?: Prisma.BoolFilter<"XUtilisateurs"> | boolean;
    NomJeuneFille?: Prisma.StringFilter<"XUtilisateurs"> | string;
    Email?: Prisma.StringFilter<"XUtilisateurs"> | string;
    MotsClefs?: Prisma.StringNullableFilter<"XUtilisateurs"> | string | null;
    ID4DUtilisateur?: Prisma.IntFilter<"XUtilisateurs"> | number;
    AccesStructure?: Prisma.BoolFilter<"XUtilisateurs"> | boolean;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsListRelationFilter;
}, "PK_UUID" | "Initiales">;
export type XUtilisateursOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Initiales?: Prisma.SortOrder;
    Passoire?: Prisma.SortOrder;
    Anniversaire?: Prisma.SortOrder;
    Mec?: Prisma.SortOrder;
    NomJeuneFille?: Prisma.SortOrder;
    Email?: Prisma.SortOrder;
    MotsClefs?: Prisma.SortOrderInput | Prisma.SortOrder;
    ID4DUtilisateur?: Prisma.SortOrder;
    AccesStructure?: Prisma.SortOrder;
    _count?: Prisma.XUtilisateursCountOrderByAggregateInput;
    _avg?: Prisma.XUtilisateursAvgOrderByAggregateInput;
    _max?: Prisma.XUtilisateursMaxOrderByAggregateInput;
    _min?: Prisma.XUtilisateursMinOrderByAggregateInput;
    _sum?: Prisma.XUtilisateursSumOrderByAggregateInput;
};
export type XUtilisateursScalarWhereWithAggregatesInput = {
    AND?: Prisma.XUtilisateursScalarWhereWithAggregatesInput | Prisma.XUtilisateursScalarWhereWithAggregatesInput[];
    OR?: Prisma.XUtilisateursScalarWhereWithAggregatesInput[];
    NOT?: Prisma.XUtilisateursScalarWhereWithAggregatesInput | Prisma.XUtilisateursScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Nom?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Prenom?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Initiales?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Passoire?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Anniversaire?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Mec?: Prisma.BoolWithAggregatesFilter<"XUtilisateurs"> | boolean;
    NomJeuneFille?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    Email?: Prisma.StringWithAggregatesFilter<"XUtilisateurs"> | string;
    MotsClefs?: Prisma.StringNullableWithAggregatesFilter<"XUtilisateurs"> | string | null;
    ID4DUtilisateur?: Prisma.IntWithAggregatesFilter<"XUtilisateurs"> | number;
    AccesStructure?: Prisma.BoolWithAggregatesFilter<"XUtilisateurs"> | boolean;
};
export type XUtilisateursCreateInput = {
    PK_UUID: string;
    Nom?: string;
    Prenom?: string;
    Initiales?: string;
    Passoire?: string;
    Anniversaire?: string;
    Mec?: boolean;
    NomJeuneFille?: string;
    Email?: string;
    MotsClefs?: string | null;
    ID4DUtilisateur?: number;
    AccesStructure?: boolean;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsCreateNestedManyWithoutXLocalisations_XUtilisateursInput;
};
export type XUtilisateursUncheckedCreateInput = {
    PK_UUID: string;
    Nom?: string;
    Prenom?: string;
    Initiales?: string;
    Passoire?: string;
    Anniversaire?: string;
    Mec?: boolean;
    NomJeuneFille?: string;
    Email?: string;
    MotsClefs?: string | null;
    ID4DUtilisateur?: number;
    AccesStructure?: boolean;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsUncheckedCreateNestedManyWithoutXLocalisations_XUtilisateursInput;
};
export type XUtilisateursUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    Initiales?: Prisma.StringFieldUpdateOperationsInput | string;
    Passoire?: Prisma.StringFieldUpdateOperationsInput | string;
    Anniversaire?: Prisma.StringFieldUpdateOperationsInput | string;
    Mec?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NomJeuneFille?: Prisma.StringFieldUpdateOperationsInput | string;
    Email?: Prisma.StringFieldUpdateOperationsInput | string;
    MotsClefs?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ID4DUtilisateur?: Prisma.IntFieldUpdateOperationsInput | number;
    AccesStructure?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsUpdateManyWithoutXLocalisations_XUtilisateursNestedInput;
};
export type XUtilisateursUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    Initiales?: Prisma.StringFieldUpdateOperationsInput | string;
    Passoire?: Prisma.StringFieldUpdateOperationsInput | string;
    Anniversaire?: Prisma.StringFieldUpdateOperationsInput | string;
    Mec?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NomJeuneFille?: Prisma.StringFieldUpdateOperationsInput | string;
    Email?: Prisma.StringFieldUpdateOperationsInput | string;
    MotsClefs?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ID4DUtilisateur?: Prisma.IntFieldUpdateOperationsInput | number;
    AccesStructure?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    XUtilisateurs_XLocalisations?: Prisma.XLocalisationsUncheckedUpdateManyWithoutXLocalisations_XUtilisateursNestedInput;
};
export type XUtilisateursCreateManyInput = {
    PK_UUID: string;
    Nom?: string;
    Prenom?: string;
    Initiales?: string;
    Passoire?: string;
    Anniversaire?: string;
    Mec?: boolean;
    NomJeuneFille?: string;
    Email?: string;
    MotsClefs?: string | null;
    ID4DUtilisateur?: number;
    AccesStructure?: boolean;
};
export type XUtilisateursUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    Initiales?: Prisma.StringFieldUpdateOperationsInput | string;
    Passoire?: Prisma.StringFieldUpdateOperationsInput | string;
    Anniversaire?: Prisma.StringFieldUpdateOperationsInput | string;
    Mec?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NomJeuneFille?: Prisma.StringFieldUpdateOperationsInput | string;
    Email?: Prisma.StringFieldUpdateOperationsInput | string;
    MotsClefs?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ID4DUtilisateur?: Prisma.IntFieldUpdateOperationsInput | number;
    AccesStructure?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XUtilisateursUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    Initiales?: Prisma.StringFieldUpdateOperationsInput | string;
    Passoire?: Prisma.StringFieldUpdateOperationsInput | string;
    Anniversaire?: Prisma.StringFieldUpdateOperationsInput | string;
    Mec?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NomJeuneFille?: Prisma.StringFieldUpdateOperationsInput | string;
    Email?: Prisma.StringFieldUpdateOperationsInput | string;
    MotsClefs?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ID4DUtilisateur?: Prisma.IntFieldUpdateOperationsInput | number;
    AccesStructure?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XUtilisateursCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Initiales?: Prisma.SortOrder;
    Passoire?: Prisma.SortOrder;
    Anniversaire?: Prisma.SortOrder;
    Mec?: Prisma.SortOrder;
    NomJeuneFille?: Prisma.SortOrder;
    Email?: Prisma.SortOrder;
    MotsClefs?: Prisma.SortOrder;
    ID4DUtilisateur?: Prisma.SortOrder;
    AccesStructure?: Prisma.SortOrder;
};
export type XUtilisateursAvgOrderByAggregateInput = {
    ID4DUtilisateur?: Prisma.SortOrder;
};
export type XUtilisateursMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Initiales?: Prisma.SortOrder;
    Passoire?: Prisma.SortOrder;
    Anniversaire?: Prisma.SortOrder;
    Mec?: Prisma.SortOrder;
    NomJeuneFille?: Prisma.SortOrder;
    Email?: Prisma.SortOrder;
    MotsClefs?: Prisma.SortOrder;
    ID4DUtilisateur?: Prisma.SortOrder;
    AccesStructure?: Prisma.SortOrder;
};
export type XUtilisateursMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    Nom?: Prisma.SortOrder;
    Prenom?: Prisma.SortOrder;
    Initiales?: Prisma.SortOrder;
    Passoire?: Prisma.SortOrder;
    Anniversaire?: Prisma.SortOrder;
    Mec?: Prisma.SortOrder;
    NomJeuneFille?: Prisma.SortOrder;
    Email?: Prisma.SortOrder;
    MotsClefs?: Prisma.SortOrder;
    ID4DUtilisateur?: Prisma.SortOrder;
    AccesStructure?: Prisma.SortOrder;
};
export type XUtilisateursSumOrderByAggregateInput = {
    ID4DUtilisateur?: Prisma.SortOrder;
};
export type XUtilisateursNullableScalarRelationFilter = {
    is?: Prisma.XUtilisateursWhereInput | null;
    isNot?: Prisma.XUtilisateursWhereInput | null;
};
export type XUtilisateursCreateNestedOneWithoutXUtilisateurs_XLocalisationsInput = {
    create?: Prisma.XOR<Prisma.XUtilisateursCreateWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUncheckedCreateWithoutXUtilisateurs_XLocalisationsInput>;
    connectOrCreate?: Prisma.XUtilisateursCreateOrConnectWithoutXUtilisateurs_XLocalisationsInput;
    connect?: Prisma.XUtilisateursWhereUniqueInput;
};
export type XUtilisateursUpdateOneWithoutXUtilisateurs_XLocalisationsNestedInput = {
    create?: Prisma.XOR<Prisma.XUtilisateursCreateWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUncheckedCreateWithoutXUtilisateurs_XLocalisationsInput>;
    connectOrCreate?: Prisma.XUtilisateursCreateOrConnectWithoutXUtilisateurs_XLocalisationsInput;
    upsert?: Prisma.XUtilisateursUpsertWithoutXUtilisateurs_XLocalisationsInput;
    disconnect?: Prisma.XUtilisateursWhereInput | boolean;
    delete?: Prisma.XUtilisateursWhereInput | boolean;
    connect?: Prisma.XUtilisateursWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.XUtilisateursUpdateToOneWithWhereWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUpdateWithoutXUtilisateurs_XLocalisationsInput>, Prisma.XUtilisateursUncheckedUpdateWithoutXUtilisateurs_XLocalisationsInput>;
};
export type XUtilisateursCreateWithoutXUtilisateurs_XLocalisationsInput = {
    PK_UUID: string;
    Nom?: string;
    Prenom?: string;
    Initiales?: string;
    Passoire?: string;
    Anniversaire?: string;
    Mec?: boolean;
    NomJeuneFille?: string;
    Email?: string;
    MotsClefs?: string | null;
    ID4DUtilisateur?: number;
    AccesStructure?: boolean;
};
export type XUtilisateursUncheckedCreateWithoutXUtilisateurs_XLocalisationsInput = {
    PK_UUID: string;
    Nom?: string;
    Prenom?: string;
    Initiales?: string;
    Passoire?: string;
    Anniversaire?: string;
    Mec?: boolean;
    NomJeuneFille?: string;
    Email?: string;
    MotsClefs?: string | null;
    ID4DUtilisateur?: number;
    AccesStructure?: boolean;
};
export type XUtilisateursCreateOrConnectWithoutXUtilisateurs_XLocalisationsInput = {
    where: Prisma.XUtilisateursWhereUniqueInput;
    create: Prisma.XOR<Prisma.XUtilisateursCreateWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUncheckedCreateWithoutXUtilisateurs_XLocalisationsInput>;
};
export type XUtilisateursUpsertWithoutXUtilisateurs_XLocalisationsInput = {
    update: Prisma.XOR<Prisma.XUtilisateursUpdateWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUncheckedUpdateWithoutXUtilisateurs_XLocalisationsInput>;
    create: Prisma.XOR<Prisma.XUtilisateursCreateWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUncheckedCreateWithoutXUtilisateurs_XLocalisationsInput>;
    where?: Prisma.XUtilisateursWhereInput;
};
export type XUtilisateursUpdateToOneWithWhereWithoutXUtilisateurs_XLocalisationsInput = {
    where?: Prisma.XUtilisateursWhereInput;
    data: Prisma.XOR<Prisma.XUtilisateursUpdateWithoutXUtilisateurs_XLocalisationsInput, Prisma.XUtilisateursUncheckedUpdateWithoutXUtilisateurs_XLocalisationsInput>;
};
export type XUtilisateursUpdateWithoutXUtilisateurs_XLocalisationsInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    Initiales?: Prisma.StringFieldUpdateOperationsInput | string;
    Passoire?: Prisma.StringFieldUpdateOperationsInput | string;
    Anniversaire?: Prisma.StringFieldUpdateOperationsInput | string;
    Mec?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NomJeuneFille?: Prisma.StringFieldUpdateOperationsInput | string;
    Email?: Prisma.StringFieldUpdateOperationsInput | string;
    MotsClefs?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ID4DUtilisateur?: Prisma.IntFieldUpdateOperationsInput | number;
    AccesStructure?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XUtilisateursUncheckedUpdateWithoutXUtilisateurs_XLocalisationsInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Nom?: Prisma.StringFieldUpdateOperationsInput | string;
    Prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    Initiales?: Prisma.StringFieldUpdateOperationsInput | string;
    Passoire?: Prisma.StringFieldUpdateOperationsInput | string;
    Anniversaire?: Prisma.StringFieldUpdateOperationsInput | string;
    Mec?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NomJeuneFille?: Prisma.StringFieldUpdateOperationsInput | string;
    Email?: Prisma.StringFieldUpdateOperationsInput | string;
    MotsClefs?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ID4DUtilisateur?: Prisma.IntFieldUpdateOperationsInput | number;
    AccesStructure?: Prisma.BoolFieldUpdateOperationsInput | boolean;
};
export type XUtilisateursCountOutputType = {
    XUtilisateurs_XLocalisations: number;
};
export type XUtilisateursCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    XUtilisateurs_XLocalisations?: boolean | XUtilisateursCountOutputTypeCountXUtilisateurs_XLocalisationsArgs;
};
export type XUtilisateursCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursCountOutputTypeSelect<ExtArgs> | null;
};
export type XUtilisateursCountOutputTypeCountXUtilisateurs_XLocalisationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XLocalisationsWhereInput;
};
export type XUtilisateursSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Initiales?: boolean;
    Passoire?: boolean;
    Anniversaire?: boolean;
    Mec?: boolean;
    NomJeuneFille?: boolean;
    Email?: boolean;
    MotsClefs?: boolean;
    ID4DUtilisateur?: boolean;
    AccesStructure?: boolean;
    XUtilisateurs_XLocalisations?: boolean | Prisma.XUtilisateurs$XUtilisateurs_XLocalisationsArgs<ExtArgs>;
    _count?: boolean | Prisma.XUtilisateursCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["xUtilisateurs"]>;
export type XUtilisateursSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Initiales?: boolean;
    Passoire?: boolean;
    Anniversaire?: boolean;
    Mec?: boolean;
    NomJeuneFille?: boolean;
    Email?: boolean;
    MotsClefs?: boolean;
    ID4DUtilisateur?: boolean;
    AccesStructure?: boolean;
}, ExtArgs["result"]["xUtilisateurs"]>;
export type XUtilisateursSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Initiales?: boolean;
    Passoire?: boolean;
    Anniversaire?: boolean;
    Mec?: boolean;
    NomJeuneFille?: boolean;
    Email?: boolean;
    MotsClefs?: boolean;
    ID4DUtilisateur?: boolean;
    AccesStructure?: boolean;
}, ExtArgs["result"]["xUtilisateurs"]>;
export type XUtilisateursSelectScalar = {
    PK_UUID?: boolean;
    Nom?: boolean;
    Prenom?: boolean;
    Initiales?: boolean;
    Passoire?: boolean;
    Anniversaire?: boolean;
    Mec?: boolean;
    NomJeuneFille?: boolean;
    Email?: boolean;
    MotsClefs?: boolean;
    ID4DUtilisateur?: boolean;
    AccesStructure?: boolean;
};
export type XUtilisateursOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "Nom" | "Prenom" | "Initiales" | "Passoire" | "Anniversaire" | "Mec" | "NomJeuneFille" | "Email" | "MotsClefs" | "ID4DUtilisateur" | "AccesStructure", ExtArgs["result"]["xUtilisateurs"]>;
export type XUtilisateursInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    XUtilisateurs_XLocalisations?: boolean | Prisma.XUtilisateurs$XUtilisateurs_XLocalisationsArgs<ExtArgs>;
    _count?: boolean | Prisma.XUtilisateursCountOutputTypeDefaultArgs<ExtArgs>;
};
export type XUtilisateursIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type XUtilisateursIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $XUtilisateursPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "XUtilisateurs";
    objects: {
        XUtilisateurs_XLocalisations: Prisma.$XLocalisationsPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        Nom: string;
        Prenom: string;
        Initiales: string;
        Passoire: string;
        Anniversaire: string;
        Mec: boolean;
        NomJeuneFille: string;
        Email: string;
        MotsClefs: string | null;
        ID4DUtilisateur: number;
        AccesStructure: boolean;
    }, ExtArgs["result"]["xUtilisateurs"]>;
    composites: {};
};
export type XUtilisateursGetPayload<S extends boolean | null | undefined | XUtilisateursDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload, S>;
export type XUtilisateursCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<XUtilisateursFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: XUtilisateursCountAggregateInputType | true;
};
export interface XUtilisateursDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['XUtilisateurs'];
        meta: {
            name: 'XUtilisateurs';
        };
    };
    findUnique<T extends XUtilisateursFindUniqueArgs>(args: Prisma.SelectSubset<T, XUtilisateursFindUniqueArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends XUtilisateursFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, XUtilisateursFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends XUtilisateursFindFirstArgs>(args?: Prisma.SelectSubset<T, XUtilisateursFindFirstArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends XUtilisateursFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, XUtilisateursFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends XUtilisateursFindManyArgs>(args?: Prisma.SelectSubset<T, XUtilisateursFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends XUtilisateursCreateArgs>(args: Prisma.SelectSubset<T, XUtilisateursCreateArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends XUtilisateursCreateManyArgs>(args?: Prisma.SelectSubset<T, XUtilisateursCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends XUtilisateursCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, XUtilisateursCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends XUtilisateursDeleteArgs>(args: Prisma.SelectSubset<T, XUtilisateursDeleteArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends XUtilisateursUpdateArgs>(args: Prisma.SelectSubset<T, XUtilisateursUpdateArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends XUtilisateursDeleteManyArgs>(args?: Prisma.SelectSubset<T, XUtilisateursDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends XUtilisateursUpdateManyArgs>(args: Prisma.SelectSubset<T, XUtilisateursUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends XUtilisateursUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, XUtilisateursUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends XUtilisateursUpsertArgs>(args: Prisma.SelectSubset<T, XUtilisateursUpsertArgs<ExtArgs>>): Prisma.Prisma__XUtilisateursClient<runtime.Types.Result.GetResult<Prisma.$XUtilisateursPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends XUtilisateursCountArgs>(args?: Prisma.Subset<T, XUtilisateursCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], XUtilisateursCountAggregateOutputType> : number>;
    aggregate<T extends XUtilisateursAggregateArgs>(args: Prisma.Subset<T, XUtilisateursAggregateArgs>): Prisma.PrismaPromise<GetXUtilisateursAggregateType<T>>;
    groupBy<T extends XUtilisateursGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: XUtilisateursGroupByArgs['orderBy'];
    } : {
        orderBy?: XUtilisateursGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, XUtilisateursGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetXUtilisateursGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: XUtilisateursFieldRefs;
}
export interface Prisma__XUtilisateursClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    XUtilisateurs_XLocalisations<T extends Prisma.XUtilisateurs$XUtilisateurs_XLocalisationsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.XUtilisateurs$XUtilisateurs_XLocalisationsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$XLocalisationsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface XUtilisateursFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Nom: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Prenom: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Initiales: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Passoire: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Anniversaire: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Mec: Prisma.FieldRef<"XUtilisateurs", 'Boolean'>;
    readonly NomJeuneFille: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly Email: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly MotsClefs: Prisma.FieldRef<"XUtilisateurs", 'String'>;
    readonly ID4DUtilisateur: Prisma.FieldRef<"XUtilisateurs", 'Int'>;
    readonly AccesStructure: Prisma.FieldRef<"XUtilisateurs", 'Boolean'>;
}
export type XUtilisateursFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where: Prisma.XUtilisateursWhereUniqueInput;
};
export type XUtilisateursFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where: Prisma.XUtilisateursWhereUniqueInput;
};
export type XUtilisateursFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where?: Prisma.XUtilisateursWhereInput;
    orderBy?: Prisma.XUtilisateursOrderByWithRelationInput | Prisma.XUtilisateursOrderByWithRelationInput[];
    cursor?: Prisma.XUtilisateursWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XUtilisateursScalarFieldEnum | Prisma.XUtilisateursScalarFieldEnum[];
};
export type XUtilisateursFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where?: Prisma.XUtilisateursWhereInput;
    orderBy?: Prisma.XUtilisateursOrderByWithRelationInput | Prisma.XUtilisateursOrderByWithRelationInput[];
    cursor?: Prisma.XUtilisateursWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XUtilisateursScalarFieldEnum | Prisma.XUtilisateursScalarFieldEnum[];
};
export type XUtilisateursFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where?: Prisma.XUtilisateursWhereInput;
    orderBy?: Prisma.XUtilisateursOrderByWithRelationInput | Prisma.XUtilisateursOrderByWithRelationInput[];
    cursor?: Prisma.XUtilisateursWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XUtilisateursScalarFieldEnum | Prisma.XUtilisateursScalarFieldEnum[];
};
export type XUtilisateursCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XUtilisateursCreateInput, Prisma.XUtilisateursUncheckedCreateInput>;
};
export type XUtilisateursCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XUtilisateursCreateManyInput | Prisma.XUtilisateursCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XUtilisateursCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    data: Prisma.XUtilisateursCreateManyInput | Prisma.XUtilisateursCreateManyInput[];
    skipDuplicates?: boolean;
};
export type XUtilisateursUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XUtilisateursUpdateInput, Prisma.XUtilisateursUncheckedUpdateInput>;
    where: Prisma.XUtilisateursWhereUniqueInput;
};
export type XUtilisateursUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.XUtilisateursUpdateManyMutationInput, Prisma.XUtilisateursUncheckedUpdateManyInput>;
    where?: Prisma.XUtilisateursWhereInput;
    limit?: number;
};
export type XUtilisateursUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.XUtilisateursUpdateManyMutationInput, Prisma.XUtilisateursUncheckedUpdateManyInput>;
    where?: Prisma.XUtilisateursWhereInput;
    limit?: number;
};
export type XUtilisateursUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where: Prisma.XUtilisateursWhereUniqueInput;
    create: Prisma.XOR<Prisma.XUtilisateursCreateInput, Prisma.XUtilisateursUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.XUtilisateursUpdateInput, Prisma.XUtilisateursUncheckedUpdateInput>;
};
export type XUtilisateursDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
    where: Prisma.XUtilisateursWhereUniqueInput;
};
export type XUtilisateursDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.XUtilisateursWhereInput;
    limit?: number;
};
export type XUtilisateurs$XUtilisateurs_XLocalisationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XLocalisationsSelect<ExtArgs> | null;
    omit?: Prisma.XLocalisationsOmit<ExtArgs> | null;
    include?: Prisma.XLocalisationsInclude<ExtArgs> | null;
    where?: Prisma.XLocalisationsWhereInput;
    orderBy?: Prisma.XLocalisationsOrderByWithRelationInput | Prisma.XLocalisationsOrderByWithRelationInput[];
    cursor?: Prisma.XLocalisationsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.XLocalisationsScalarFieldEnum | Prisma.XLocalisationsScalarFieldEnum[];
};
export type XUtilisateursDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.XUtilisateursSelect<ExtArgs> | null;
    omit?: Prisma.XUtilisateursOmit<ExtArgs> | null;
    include?: Prisma.XUtilisateursInclude<ExtArgs> | null;
};
