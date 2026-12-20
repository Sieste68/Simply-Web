import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type InteractionsModel = runtime.Types.Result.DefaultSelection<Prisma.$InteractionsPayload>;
export type AggregateInteractions = {
    _count: InteractionsCountAggregateOutputType | null;
    _min: InteractionsMinAggregateOutputType | null;
    _max: InteractionsMaxAggregateOutputType | null;
};
export type InteractionsMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    Quand: Date | null;
    Sujet: string | null;
    Commentaire: string | null;
    Nature: string | null;
};
export type InteractionsMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    Quand: Date | null;
    Sujet: string | null;
    Commentaire: string | null;
    Nature: string | null;
};
export type InteractionsCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    Quand: number;
    Sujet: number;
    Commentaire: number;
    Nature: number;
    _all: number;
};
export type InteractionsMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Quand?: true;
    Sujet?: true;
    Commentaire?: true;
    Nature?: true;
};
export type InteractionsMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Quand?: true;
    Sujet?: true;
    Commentaire?: true;
    Nature?: true;
};
export type InteractionsCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Quand?: true;
    Sujet?: true;
    Commentaire?: true;
    Nature?: true;
    _all?: true;
};
export type InteractionsAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.InteractionsWhereInput;
    orderBy?: Prisma.InteractionsOrderByWithRelationInput | Prisma.InteractionsOrderByWithRelationInput[];
    cursor?: Prisma.InteractionsWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | InteractionsCountAggregateInputType;
    _min?: InteractionsMinAggregateInputType;
    _max?: InteractionsMaxAggregateInputType;
};
export type GetInteractionsAggregateType<T extends InteractionsAggregateArgs> = {
    [P in keyof T & keyof AggregateInteractions]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateInteractions[P]> : Prisma.GetScalarType<T[P], AggregateInteractions[P]>;
};
export type InteractionsGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.InteractionsWhereInput;
    orderBy?: Prisma.InteractionsOrderByWithAggregationInput | Prisma.InteractionsOrderByWithAggregationInput[];
    by: Prisma.InteractionsScalarFieldEnum[] | Prisma.InteractionsScalarFieldEnum;
    having?: Prisma.InteractionsScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: InteractionsCountAggregateInputType | true;
    _min?: InteractionsMinAggregateInputType;
    _max?: InteractionsMaxAggregateInputType;
};
export type InteractionsGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    Quand: Date | null;
    Sujet: string;
    Commentaire: string | null;
    Nature: string;
    _count: InteractionsCountAggregateOutputType | null;
    _min: InteractionsMinAggregateOutputType | null;
    _max: InteractionsMaxAggregateOutputType | null;
};
export type GetInteractionsGroupByPayload<T extends InteractionsGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<InteractionsGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof InteractionsGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], InteractionsGroupByOutputType[P]> : Prisma.GetScalarType<T[P], InteractionsGroupByOutputType[P]>;
}>>;
export type InteractionsWhereInput = {
    AND?: Prisma.InteractionsWhereInput | Prisma.InteractionsWhereInput[];
    OR?: Prisma.InteractionsWhereInput[];
    NOT?: Prisma.InteractionsWhereInput | Prisma.InteractionsWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Interactions"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Interactions"> | string | null;
    Quand?: Prisma.DateTimeNullableFilter<"Interactions"> | Date | string | null;
    Sujet?: Prisma.StringFilter<"Interactions"> | string;
    Commentaire?: Prisma.StringNullableFilter<"Interactions"> | string | null;
    Nature?: Prisma.StringFilter<"Interactions"> | string;
    oneInteraction?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
};
export type InteractionsOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Quand?: Prisma.SortOrderInput | Prisma.SortOrder;
    Sujet?: Prisma.SortOrder;
    Commentaire?: Prisma.SortOrderInput | Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    oneInteraction?: Prisma.MembresOrderByWithRelationInput;
};
export type InteractionsWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.InteractionsWhereInput | Prisma.InteractionsWhereInput[];
    OR?: Prisma.InteractionsWhereInput[];
    NOT?: Prisma.InteractionsWhereInput | Prisma.InteractionsWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Interactions"> | string | null;
    Quand?: Prisma.DateTimeNullableFilter<"Interactions"> | Date | string | null;
    Sujet?: Prisma.StringFilter<"Interactions"> | string;
    Commentaire?: Prisma.StringNullableFilter<"Interactions"> | string | null;
    Nature?: Prisma.StringFilter<"Interactions"> | string;
    oneInteraction?: Prisma.XOR<Prisma.MembresNullableScalarRelationFilter, Prisma.MembresWhereInput> | null;
}, "PK_UUID">;
export type InteractionsOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Quand?: Prisma.SortOrderInput | Prisma.SortOrder;
    Sujet?: Prisma.SortOrder;
    Commentaire?: Prisma.SortOrderInput | Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
    _count?: Prisma.InteractionsCountOrderByAggregateInput;
    _max?: Prisma.InteractionsMaxOrderByAggregateInput;
    _min?: Prisma.InteractionsMinOrderByAggregateInput;
};
export type InteractionsScalarWhereWithAggregatesInput = {
    AND?: Prisma.InteractionsScalarWhereWithAggregatesInput | Prisma.InteractionsScalarWhereWithAggregatesInput[];
    OR?: Prisma.InteractionsScalarWhereWithAggregatesInput[];
    NOT?: Prisma.InteractionsScalarWhereWithAggregatesInput | Prisma.InteractionsScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Interactions"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Interactions"> | string | null;
    Quand?: Prisma.DateTimeNullableWithAggregatesFilter<"Interactions"> | Date | string | null;
    Sujet?: Prisma.StringWithAggregatesFilter<"Interactions"> | string;
    Commentaire?: Prisma.StringNullableWithAggregatesFilter<"Interactions"> | string | null;
    Nature?: Prisma.StringWithAggregatesFilter<"Interactions"> | string;
};
export type InteractionsCreateInput = {
    PK_UUID: string;
    Quand?: Date | string | null;
    Sujet?: string;
    Commentaire?: string | null;
    Nature?: string;
    oneInteraction?: Prisma.MembresCreateNestedOneWithoutAllInteractionsInput;
};
export type InteractionsUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Quand?: Date | string | null;
    Sujet?: string;
    Commentaire?: string | null;
    Nature?: string;
};
export type InteractionsUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
    oneInteraction?: Prisma.MembresUpdateOneWithoutAllInteractionsNestedInput;
};
export type InteractionsUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type InteractionsCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Quand?: Date | string | null;
    Sujet?: string;
    Commentaire?: string | null;
    Nature?: string;
};
export type InteractionsUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type InteractionsUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type InteractionsListRelationFilter = {
    every?: Prisma.InteractionsWhereInput;
    some?: Prisma.InteractionsWhereInput;
    none?: Prisma.InteractionsWhereInput;
};
export type InteractionsOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type InteractionsCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Quand?: Prisma.SortOrder;
    Sujet?: Prisma.SortOrder;
    Commentaire?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
};
export type InteractionsMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Quand?: Prisma.SortOrder;
    Sujet?: Prisma.SortOrder;
    Commentaire?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
};
export type InteractionsMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Quand?: Prisma.SortOrder;
    Sujet?: Prisma.SortOrder;
    Commentaire?: Prisma.SortOrder;
    Nature?: Prisma.SortOrder;
};
export type InteractionsCreateNestedManyWithoutOneInteractionInput = {
    create?: Prisma.XOR<Prisma.InteractionsCreateWithoutOneInteractionInput, Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput> | Prisma.InteractionsCreateWithoutOneInteractionInput[] | Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput[];
    connectOrCreate?: Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput | Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput[];
    createMany?: Prisma.InteractionsCreateManyOneInteractionInputEnvelope;
    connect?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
};
export type InteractionsUncheckedCreateNestedManyWithoutOneInteractionInput = {
    create?: Prisma.XOR<Prisma.InteractionsCreateWithoutOneInteractionInput, Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput> | Prisma.InteractionsCreateWithoutOneInteractionInput[] | Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput[];
    connectOrCreate?: Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput | Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput[];
    createMany?: Prisma.InteractionsCreateManyOneInteractionInputEnvelope;
    connect?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
};
export type InteractionsUpdateManyWithoutOneInteractionNestedInput = {
    create?: Prisma.XOR<Prisma.InteractionsCreateWithoutOneInteractionInput, Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput> | Prisma.InteractionsCreateWithoutOneInteractionInput[] | Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput[];
    connectOrCreate?: Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput | Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput[];
    upsert?: Prisma.InteractionsUpsertWithWhereUniqueWithoutOneInteractionInput | Prisma.InteractionsUpsertWithWhereUniqueWithoutOneInteractionInput[];
    createMany?: Prisma.InteractionsCreateManyOneInteractionInputEnvelope;
    set?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    disconnect?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    delete?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    connect?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    update?: Prisma.InteractionsUpdateWithWhereUniqueWithoutOneInteractionInput | Prisma.InteractionsUpdateWithWhereUniqueWithoutOneInteractionInput[];
    updateMany?: Prisma.InteractionsUpdateManyWithWhereWithoutOneInteractionInput | Prisma.InteractionsUpdateManyWithWhereWithoutOneInteractionInput[];
    deleteMany?: Prisma.InteractionsScalarWhereInput | Prisma.InteractionsScalarWhereInput[];
};
export type InteractionsUncheckedUpdateManyWithoutOneInteractionNestedInput = {
    create?: Prisma.XOR<Prisma.InteractionsCreateWithoutOneInteractionInput, Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput> | Prisma.InteractionsCreateWithoutOneInteractionInput[] | Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput[];
    connectOrCreate?: Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput | Prisma.InteractionsCreateOrConnectWithoutOneInteractionInput[];
    upsert?: Prisma.InteractionsUpsertWithWhereUniqueWithoutOneInteractionInput | Prisma.InteractionsUpsertWithWhereUniqueWithoutOneInteractionInput[];
    createMany?: Prisma.InteractionsCreateManyOneInteractionInputEnvelope;
    set?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    disconnect?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    delete?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    connect?: Prisma.InteractionsWhereUniqueInput | Prisma.InteractionsWhereUniqueInput[];
    update?: Prisma.InteractionsUpdateWithWhereUniqueWithoutOneInteractionInput | Prisma.InteractionsUpdateWithWhereUniqueWithoutOneInteractionInput[];
    updateMany?: Prisma.InteractionsUpdateManyWithWhereWithoutOneInteractionInput | Prisma.InteractionsUpdateManyWithWhereWithoutOneInteractionInput[];
    deleteMany?: Prisma.InteractionsScalarWhereInput | Prisma.InteractionsScalarWhereInput[];
};
export type InteractionsCreateWithoutOneInteractionInput = {
    PK_UUID: string;
    Quand?: Date | string | null;
    Sujet?: string;
    Commentaire?: string | null;
    Nature?: string;
};
export type InteractionsUncheckedCreateWithoutOneInteractionInput = {
    PK_UUID: string;
    Quand?: Date | string | null;
    Sujet?: string;
    Commentaire?: string | null;
    Nature?: string;
};
export type InteractionsCreateOrConnectWithoutOneInteractionInput = {
    where: Prisma.InteractionsWhereUniqueInput;
    create: Prisma.XOR<Prisma.InteractionsCreateWithoutOneInteractionInput, Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput>;
};
export type InteractionsCreateManyOneInteractionInputEnvelope = {
    data: Prisma.InteractionsCreateManyOneInteractionInput | Prisma.InteractionsCreateManyOneInteractionInput[];
    skipDuplicates?: boolean;
};
export type InteractionsUpsertWithWhereUniqueWithoutOneInteractionInput = {
    where: Prisma.InteractionsWhereUniqueInput;
    update: Prisma.XOR<Prisma.InteractionsUpdateWithoutOneInteractionInput, Prisma.InteractionsUncheckedUpdateWithoutOneInteractionInput>;
    create: Prisma.XOR<Prisma.InteractionsCreateWithoutOneInteractionInput, Prisma.InteractionsUncheckedCreateWithoutOneInteractionInput>;
};
export type InteractionsUpdateWithWhereUniqueWithoutOneInteractionInput = {
    where: Prisma.InteractionsWhereUniqueInput;
    data: Prisma.XOR<Prisma.InteractionsUpdateWithoutOneInteractionInput, Prisma.InteractionsUncheckedUpdateWithoutOneInteractionInput>;
};
export type InteractionsUpdateManyWithWhereWithoutOneInteractionInput = {
    where: Prisma.InteractionsScalarWhereInput;
    data: Prisma.XOR<Prisma.InteractionsUpdateManyMutationInput, Prisma.InteractionsUncheckedUpdateManyWithoutOneInteractionInput>;
};
export type InteractionsScalarWhereInput = {
    AND?: Prisma.InteractionsScalarWhereInput | Prisma.InteractionsScalarWhereInput[];
    OR?: Prisma.InteractionsScalarWhereInput[];
    NOT?: Prisma.InteractionsScalarWhereInput | Prisma.InteractionsScalarWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Interactions"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Interactions"> | string | null;
    Quand?: Prisma.DateTimeNullableFilter<"Interactions"> | Date | string | null;
    Sujet?: Prisma.StringFilter<"Interactions"> | string;
    Commentaire?: Prisma.StringNullableFilter<"Interactions"> | string | null;
    Nature?: Prisma.StringFilter<"Interactions"> | string;
};
export type InteractionsCreateManyOneInteractionInput = {
    PK_UUID: string;
    Quand?: Date | string | null;
    Sujet?: string;
    Commentaire?: string | null;
    Nature?: string;
};
export type InteractionsUpdateWithoutOneInteractionInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type InteractionsUncheckedUpdateWithoutOneInteractionInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type InteractionsUncheckedUpdateManyWithoutOneInteractionInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    Quand?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    Sujet?: Prisma.StringFieldUpdateOperationsInput | string;
    Commentaire?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Nature?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type InteractionsSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Quand?: boolean;
    Sujet?: boolean;
    Commentaire?: boolean;
    Nature?: boolean;
    oneInteraction?: boolean | Prisma.Interactions$oneInteractionArgs<ExtArgs>;
}, ExtArgs["result"]["interactions"]>;
export type InteractionsSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Quand?: boolean;
    Sujet?: boolean;
    Commentaire?: boolean;
    Nature?: boolean;
    oneInteraction?: boolean | Prisma.Interactions$oneInteractionArgs<ExtArgs>;
}, ExtArgs["result"]["interactions"]>;
export type InteractionsSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Quand?: boolean;
    Sujet?: boolean;
    Commentaire?: boolean;
    Nature?: boolean;
    oneInteraction?: boolean | Prisma.Interactions$oneInteractionArgs<ExtArgs>;
}, ExtArgs["result"]["interactions"]>;
export type InteractionsSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Quand?: boolean;
    Sujet?: boolean;
    Commentaire?: boolean;
    Nature?: boolean;
};
export type InteractionsOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "Quand" | "Sujet" | "Commentaire" | "Nature", ExtArgs["result"]["interactions"]>;
export type InteractionsInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneInteraction?: boolean | Prisma.Interactions$oneInteractionArgs<ExtArgs>;
};
export type InteractionsIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneInteraction?: boolean | Prisma.Interactions$oneInteractionArgs<ExtArgs>;
};
export type InteractionsIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    oneInteraction?: boolean | Prisma.Interactions$oneInteractionArgs<ExtArgs>;
};
export type $InteractionsPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Interactions";
    objects: {
        oneInteraction: Prisma.$MembresPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        Quand: Date | null;
        Sujet: string;
        Commentaire: string | null;
        Nature: string;
    }, ExtArgs["result"]["interactions"]>;
    composites: {};
};
export type InteractionsGetPayload<S extends boolean | null | undefined | InteractionsDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$InteractionsPayload, S>;
export type InteractionsCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<InteractionsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: InteractionsCountAggregateInputType | true;
};
export interface InteractionsDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Interactions'];
        meta: {
            name: 'Interactions';
        };
    };
    findUnique<T extends InteractionsFindUniqueArgs>(args: Prisma.SelectSubset<T, InteractionsFindUniqueArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends InteractionsFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, InteractionsFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends InteractionsFindFirstArgs>(args?: Prisma.SelectSubset<T, InteractionsFindFirstArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends InteractionsFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, InteractionsFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends InteractionsFindManyArgs>(args?: Prisma.SelectSubset<T, InteractionsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends InteractionsCreateArgs>(args: Prisma.SelectSubset<T, InteractionsCreateArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends InteractionsCreateManyArgs>(args?: Prisma.SelectSubset<T, InteractionsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends InteractionsCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, InteractionsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends InteractionsDeleteArgs>(args: Prisma.SelectSubset<T, InteractionsDeleteArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends InteractionsUpdateArgs>(args: Prisma.SelectSubset<T, InteractionsUpdateArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends InteractionsDeleteManyArgs>(args?: Prisma.SelectSubset<T, InteractionsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends InteractionsUpdateManyArgs>(args: Prisma.SelectSubset<T, InteractionsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends InteractionsUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, InteractionsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends InteractionsUpsertArgs>(args: Prisma.SelectSubset<T, InteractionsUpsertArgs<ExtArgs>>): Prisma.Prisma__InteractionsClient<runtime.Types.Result.GetResult<Prisma.$InteractionsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends InteractionsCountArgs>(args?: Prisma.Subset<T, InteractionsCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], InteractionsCountAggregateOutputType> : number>;
    aggregate<T extends InteractionsAggregateArgs>(args: Prisma.Subset<T, InteractionsAggregateArgs>): Prisma.PrismaPromise<GetInteractionsAggregateType<T>>;
    groupBy<T extends InteractionsGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: InteractionsGroupByArgs['orderBy'];
    } : {
        orderBy?: InteractionsGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, InteractionsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetInteractionsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: InteractionsFieldRefs;
}
export interface Prisma__InteractionsClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    oneInteraction<T extends Prisma.Interactions$oneInteractionArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Interactions$oneInteractionArgs<ExtArgs>>): Prisma.Prisma__MembresClient<runtime.Types.Result.GetResult<Prisma.$MembresPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface InteractionsFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Interactions", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Interactions", 'String'>;
    readonly Quand: Prisma.FieldRef<"Interactions", 'DateTime'>;
    readonly Sujet: Prisma.FieldRef<"Interactions", 'String'>;
    readonly Commentaire: Prisma.FieldRef<"Interactions", 'String'>;
    readonly Nature: Prisma.FieldRef<"Interactions", 'String'>;
}
export type InteractionsFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where: Prisma.InteractionsWhereUniqueInput;
};
export type InteractionsFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where: Prisma.InteractionsWhereUniqueInput;
};
export type InteractionsFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where?: Prisma.InteractionsWhereInput;
    orderBy?: Prisma.InteractionsOrderByWithRelationInput | Prisma.InteractionsOrderByWithRelationInput[];
    cursor?: Prisma.InteractionsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.InteractionsScalarFieldEnum | Prisma.InteractionsScalarFieldEnum[];
};
export type InteractionsFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where?: Prisma.InteractionsWhereInput;
    orderBy?: Prisma.InteractionsOrderByWithRelationInput | Prisma.InteractionsOrderByWithRelationInput[];
    cursor?: Prisma.InteractionsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.InteractionsScalarFieldEnum | Prisma.InteractionsScalarFieldEnum[];
};
export type InteractionsFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where?: Prisma.InteractionsWhereInput;
    orderBy?: Prisma.InteractionsOrderByWithRelationInput | Prisma.InteractionsOrderByWithRelationInput[];
    cursor?: Prisma.InteractionsWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.InteractionsScalarFieldEnum | Prisma.InteractionsScalarFieldEnum[];
};
export type InteractionsCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.InteractionsCreateInput, Prisma.InteractionsUncheckedCreateInput>;
};
export type InteractionsCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.InteractionsCreateManyInput | Prisma.InteractionsCreateManyInput[];
    skipDuplicates?: boolean;
};
export type InteractionsCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    data: Prisma.InteractionsCreateManyInput | Prisma.InteractionsCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.InteractionsIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type InteractionsUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.InteractionsUpdateInput, Prisma.InteractionsUncheckedUpdateInput>;
    where: Prisma.InteractionsWhereUniqueInput;
};
export type InteractionsUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.InteractionsUpdateManyMutationInput, Prisma.InteractionsUncheckedUpdateManyInput>;
    where?: Prisma.InteractionsWhereInput;
    limit?: number;
};
export type InteractionsUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.InteractionsUpdateManyMutationInput, Prisma.InteractionsUncheckedUpdateManyInput>;
    where?: Prisma.InteractionsWhereInput;
    limit?: number;
    include?: Prisma.InteractionsIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type InteractionsUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where: Prisma.InteractionsWhereUniqueInput;
    create: Prisma.XOR<Prisma.InteractionsCreateInput, Prisma.InteractionsUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.InteractionsUpdateInput, Prisma.InteractionsUncheckedUpdateInput>;
};
export type InteractionsDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
    where: Prisma.InteractionsWhereUniqueInput;
};
export type InteractionsDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.InteractionsWhereInput;
    limit?: number;
};
export type Interactions$oneInteractionArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MembresSelect<ExtArgs> | null;
    omit?: Prisma.MembresOmit<ExtArgs> | null;
    include?: Prisma.MembresInclude<ExtArgs> | null;
    where?: Prisma.MembresWhereInput;
};
export type InteractionsDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.InteractionsSelect<ExtArgs> | null;
    omit?: Prisma.InteractionsOmit<ExtArgs> | null;
    include?: Prisma.InteractionsInclude<ExtArgs> | null;
};
