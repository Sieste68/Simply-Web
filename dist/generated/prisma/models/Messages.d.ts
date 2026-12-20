import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type MessagesModel = runtime.Types.Result.DefaultSelection<Prisma.$MessagesPayload>;
export type AggregateMessages = {
    _count: MessagesCountAggregateOutputType | null;
    _avg: MessagesAvgAggregateOutputType | null;
    _sum: MessagesSumAggregateOutputType | null;
    _min: MessagesMinAggregateOutputType | null;
    _max: MessagesMaxAggregateOutputType | null;
};
export type MessagesAvgAggregateOutputType = {
    HeureEnvoi: number | null;
    NbPJ: number | null;
};
export type MessagesSumAggregateOutputType = {
    HeureEnvoi: number | null;
    NbPJ: number | null;
};
export type MessagesMinAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    Texte: string | null;
    ObjetMessage: string | null;
    DateEnvoi: Date | null;
    HeureEnvoi: number | null;
    EnvoiRealise: boolean | null;
    NbPJ: number | null;
};
export type MessagesMaxAggregateOutputType = {
    PK_UUID: string | null;
    MembreUUID: string | null;
    Texte: string | null;
    ObjetMessage: string | null;
    DateEnvoi: Date | null;
    HeureEnvoi: number | null;
    EnvoiRealise: boolean | null;
    NbPJ: number | null;
};
export type MessagesCountAggregateOutputType = {
    PK_UUID: number;
    MembreUUID: number;
    Texte: number;
    ObjetMessage: number;
    DateEnvoi: number;
    HeureEnvoi: number;
    EnvoiRealise: number;
    NbPJ: number;
    _all: number;
};
export type MessagesAvgAggregateInputType = {
    HeureEnvoi?: true;
    NbPJ?: true;
};
export type MessagesSumAggregateInputType = {
    HeureEnvoi?: true;
    NbPJ?: true;
};
export type MessagesMinAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Texte?: true;
    ObjetMessage?: true;
    DateEnvoi?: true;
    HeureEnvoi?: true;
    EnvoiRealise?: true;
    NbPJ?: true;
};
export type MessagesMaxAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Texte?: true;
    ObjetMessage?: true;
    DateEnvoi?: true;
    HeureEnvoi?: true;
    EnvoiRealise?: true;
    NbPJ?: true;
};
export type MessagesCountAggregateInputType = {
    PK_UUID?: true;
    MembreUUID?: true;
    Texte?: true;
    ObjetMessage?: true;
    DateEnvoi?: true;
    HeureEnvoi?: true;
    EnvoiRealise?: true;
    NbPJ?: true;
    _all?: true;
};
export type MessagesAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MessagesWhereInput;
    orderBy?: Prisma.MessagesOrderByWithRelationInput | Prisma.MessagesOrderByWithRelationInput[];
    cursor?: Prisma.MessagesWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | MessagesCountAggregateInputType;
    _avg?: MessagesAvgAggregateInputType;
    _sum?: MessagesSumAggregateInputType;
    _min?: MessagesMinAggregateInputType;
    _max?: MessagesMaxAggregateInputType;
};
export type GetMessagesAggregateType<T extends MessagesAggregateArgs> = {
    [P in keyof T & keyof AggregateMessages]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateMessages[P]> : Prisma.GetScalarType<T[P], AggregateMessages[P]>;
};
export type MessagesGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MessagesWhereInput;
    orderBy?: Prisma.MessagesOrderByWithAggregationInput | Prisma.MessagesOrderByWithAggregationInput[];
    by: Prisma.MessagesScalarFieldEnum[] | Prisma.MessagesScalarFieldEnum;
    having?: Prisma.MessagesScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: MessagesCountAggregateInputType | true;
    _avg?: MessagesAvgAggregateInputType;
    _sum?: MessagesSumAggregateInputType;
    _min?: MessagesMinAggregateInputType;
    _max?: MessagesMaxAggregateInputType;
};
export type MessagesGroupByOutputType = {
    PK_UUID: string;
    MembreUUID: string | null;
    Texte: string | null;
    ObjetMessage: string;
    DateEnvoi: Date | null;
    HeureEnvoi: number | null;
    EnvoiRealise: boolean;
    NbPJ: number;
    _count: MessagesCountAggregateOutputType | null;
    _avg: MessagesAvgAggregateOutputType | null;
    _sum: MessagesSumAggregateOutputType | null;
    _min: MessagesMinAggregateOutputType | null;
    _max: MessagesMaxAggregateOutputType | null;
};
export type GetMessagesGroupByPayload<T extends MessagesGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<MessagesGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof MessagesGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], MessagesGroupByOutputType[P]> : Prisma.GetScalarType<T[P], MessagesGroupByOutputType[P]>;
}>>;
export type MessagesWhereInput = {
    AND?: Prisma.MessagesWhereInput | Prisma.MessagesWhereInput[];
    OR?: Prisma.MessagesWhereInput[];
    NOT?: Prisma.MessagesWhereInput | Prisma.MessagesWhereInput[];
    PK_UUID?: Prisma.StringFilter<"Messages"> | string;
    MembreUUID?: Prisma.StringNullableFilter<"Messages"> | string | null;
    Texte?: Prisma.StringNullableFilter<"Messages"> | string | null;
    ObjetMessage?: Prisma.StringFilter<"Messages"> | string;
    DateEnvoi?: Prisma.DateTimeNullableFilter<"Messages"> | Date | string | null;
    HeureEnvoi?: Prisma.IntNullableFilter<"Messages"> | number | null;
    EnvoiRealise?: Prisma.BoolFilter<"Messages"> | boolean;
    NbPJ?: Prisma.IntFilter<"Messages"> | number;
    allDestinataires?: Prisma.DestinatairesListRelationFilter;
};
export type MessagesOrderByWithRelationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Texte?: Prisma.SortOrderInput | Prisma.SortOrder;
    ObjetMessage?: Prisma.SortOrder;
    DateEnvoi?: Prisma.SortOrderInput | Prisma.SortOrder;
    HeureEnvoi?: Prisma.SortOrderInput | Prisma.SortOrder;
    EnvoiRealise?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
    allDestinataires?: Prisma.DestinatairesOrderByRelationAggregateInput;
};
export type MessagesWhereUniqueInput = Prisma.AtLeast<{
    PK_UUID?: string;
    AND?: Prisma.MessagesWhereInput | Prisma.MessagesWhereInput[];
    OR?: Prisma.MessagesWhereInput[];
    NOT?: Prisma.MessagesWhereInput | Prisma.MessagesWhereInput[];
    MembreUUID?: Prisma.StringNullableFilter<"Messages"> | string | null;
    Texte?: Prisma.StringNullableFilter<"Messages"> | string | null;
    ObjetMessage?: Prisma.StringFilter<"Messages"> | string;
    DateEnvoi?: Prisma.DateTimeNullableFilter<"Messages"> | Date | string | null;
    HeureEnvoi?: Prisma.IntNullableFilter<"Messages"> | number | null;
    EnvoiRealise?: Prisma.BoolFilter<"Messages"> | boolean;
    NbPJ?: Prisma.IntFilter<"Messages"> | number;
    allDestinataires?: Prisma.DestinatairesListRelationFilter;
}, "PK_UUID">;
export type MessagesOrderByWithAggregationInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrderInput | Prisma.SortOrder;
    Texte?: Prisma.SortOrderInput | Prisma.SortOrder;
    ObjetMessage?: Prisma.SortOrder;
    DateEnvoi?: Prisma.SortOrderInput | Prisma.SortOrder;
    HeureEnvoi?: Prisma.SortOrderInput | Prisma.SortOrder;
    EnvoiRealise?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
    _count?: Prisma.MessagesCountOrderByAggregateInput;
    _avg?: Prisma.MessagesAvgOrderByAggregateInput;
    _max?: Prisma.MessagesMaxOrderByAggregateInput;
    _min?: Prisma.MessagesMinOrderByAggregateInput;
    _sum?: Prisma.MessagesSumOrderByAggregateInput;
};
export type MessagesScalarWhereWithAggregatesInput = {
    AND?: Prisma.MessagesScalarWhereWithAggregatesInput | Prisma.MessagesScalarWhereWithAggregatesInput[];
    OR?: Prisma.MessagesScalarWhereWithAggregatesInput[];
    NOT?: Prisma.MessagesScalarWhereWithAggregatesInput | Prisma.MessagesScalarWhereWithAggregatesInput[];
    PK_UUID?: Prisma.StringWithAggregatesFilter<"Messages"> | string;
    MembreUUID?: Prisma.StringNullableWithAggregatesFilter<"Messages"> | string | null;
    Texte?: Prisma.StringNullableWithAggregatesFilter<"Messages"> | string | null;
    ObjetMessage?: Prisma.StringWithAggregatesFilter<"Messages"> | string;
    DateEnvoi?: Prisma.DateTimeNullableWithAggregatesFilter<"Messages"> | Date | string | null;
    HeureEnvoi?: Prisma.IntNullableWithAggregatesFilter<"Messages"> | number | null;
    EnvoiRealise?: Prisma.BoolWithAggregatesFilter<"Messages"> | boolean;
    NbPJ?: Prisma.IntWithAggregatesFilter<"Messages"> | number;
};
export type MessagesCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Texte?: string | null;
    ObjetMessage?: string;
    DateEnvoi?: Date | string | null;
    HeureEnvoi?: number | null;
    EnvoiRealise?: boolean;
    NbPJ?: number;
    allDestinataires?: Prisma.DestinatairesCreateNestedManyWithoutOneMessageInput;
};
export type MessagesUncheckedCreateInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Texte?: string | null;
    ObjetMessage?: string;
    DateEnvoi?: Date | string | null;
    HeureEnvoi?: number | null;
    EnvoiRealise?: boolean;
    NbPJ?: number;
    allDestinataires?: Prisma.DestinatairesUncheckedCreateNestedManyWithoutOneMessageInput;
};
export type MessagesUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Texte?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ObjetMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    HeureEnvoi?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    EnvoiRealise?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NbPJ?: Prisma.IntFieldUpdateOperationsInput | number;
    allDestinataires?: Prisma.DestinatairesUpdateManyWithoutOneMessageNestedInput;
};
export type MessagesUncheckedUpdateInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Texte?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ObjetMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    HeureEnvoi?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    EnvoiRealise?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NbPJ?: Prisma.IntFieldUpdateOperationsInput | number;
    allDestinataires?: Prisma.DestinatairesUncheckedUpdateManyWithoutOneMessageNestedInput;
};
export type MessagesCreateManyInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Texte?: string | null;
    ObjetMessage?: string;
    DateEnvoi?: Date | string | null;
    HeureEnvoi?: number | null;
    EnvoiRealise?: boolean;
    NbPJ?: number;
};
export type MessagesUpdateManyMutationInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Texte?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ObjetMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    HeureEnvoi?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    EnvoiRealise?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NbPJ?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type MessagesUncheckedUpdateManyInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Texte?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ObjetMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    HeureEnvoi?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    EnvoiRealise?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NbPJ?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type MessagesNullableScalarRelationFilter = {
    is?: Prisma.MessagesWhereInput | null;
    isNot?: Prisma.MessagesWhereInput | null;
};
export type MessagesCountOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Texte?: Prisma.SortOrder;
    ObjetMessage?: Prisma.SortOrder;
    DateEnvoi?: Prisma.SortOrder;
    HeureEnvoi?: Prisma.SortOrder;
    EnvoiRealise?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
};
export type MessagesAvgOrderByAggregateInput = {
    HeureEnvoi?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
};
export type MessagesMaxOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Texte?: Prisma.SortOrder;
    ObjetMessage?: Prisma.SortOrder;
    DateEnvoi?: Prisma.SortOrder;
    HeureEnvoi?: Prisma.SortOrder;
    EnvoiRealise?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
};
export type MessagesMinOrderByAggregateInput = {
    PK_UUID?: Prisma.SortOrder;
    MembreUUID?: Prisma.SortOrder;
    Texte?: Prisma.SortOrder;
    ObjetMessage?: Prisma.SortOrder;
    DateEnvoi?: Prisma.SortOrder;
    HeureEnvoi?: Prisma.SortOrder;
    EnvoiRealise?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
};
export type MessagesSumOrderByAggregateInput = {
    HeureEnvoi?: Prisma.SortOrder;
    NbPJ?: Prisma.SortOrder;
};
export type MessagesCreateNestedOneWithoutAllDestinatairesInput = {
    create?: Prisma.XOR<Prisma.MessagesCreateWithoutAllDestinatairesInput, Prisma.MessagesUncheckedCreateWithoutAllDestinatairesInput>;
    connectOrCreate?: Prisma.MessagesCreateOrConnectWithoutAllDestinatairesInput;
    connect?: Prisma.MessagesWhereUniqueInput;
};
export type MessagesUpdateOneWithoutAllDestinatairesNestedInput = {
    create?: Prisma.XOR<Prisma.MessagesCreateWithoutAllDestinatairesInput, Prisma.MessagesUncheckedCreateWithoutAllDestinatairesInput>;
    connectOrCreate?: Prisma.MessagesCreateOrConnectWithoutAllDestinatairesInput;
    upsert?: Prisma.MessagesUpsertWithoutAllDestinatairesInput;
    disconnect?: Prisma.MessagesWhereInput | boolean;
    delete?: Prisma.MessagesWhereInput | boolean;
    connect?: Prisma.MessagesWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.MessagesUpdateToOneWithWhereWithoutAllDestinatairesInput, Prisma.MessagesUpdateWithoutAllDestinatairesInput>, Prisma.MessagesUncheckedUpdateWithoutAllDestinatairesInput>;
};
export type MessagesCreateWithoutAllDestinatairesInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Texte?: string | null;
    ObjetMessage?: string;
    DateEnvoi?: Date | string | null;
    HeureEnvoi?: number | null;
    EnvoiRealise?: boolean;
    NbPJ?: number;
};
export type MessagesUncheckedCreateWithoutAllDestinatairesInput = {
    PK_UUID: string;
    MembreUUID?: string | null;
    Texte?: string | null;
    ObjetMessage?: string;
    DateEnvoi?: Date | string | null;
    HeureEnvoi?: number | null;
    EnvoiRealise?: boolean;
    NbPJ?: number;
};
export type MessagesCreateOrConnectWithoutAllDestinatairesInput = {
    where: Prisma.MessagesWhereUniqueInput;
    create: Prisma.XOR<Prisma.MessagesCreateWithoutAllDestinatairesInput, Prisma.MessagesUncheckedCreateWithoutAllDestinatairesInput>;
};
export type MessagesUpsertWithoutAllDestinatairesInput = {
    update: Prisma.XOR<Prisma.MessagesUpdateWithoutAllDestinatairesInput, Prisma.MessagesUncheckedUpdateWithoutAllDestinatairesInput>;
    create: Prisma.XOR<Prisma.MessagesCreateWithoutAllDestinatairesInput, Prisma.MessagesUncheckedCreateWithoutAllDestinatairesInput>;
    where?: Prisma.MessagesWhereInput;
};
export type MessagesUpdateToOneWithWhereWithoutAllDestinatairesInput = {
    where?: Prisma.MessagesWhereInput;
    data: Prisma.XOR<Prisma.MessagesUpdateWithoutAllDestinatairesInput, Prisma.MessagesUncheckedUpdateWithoutAllDestinatairesInput>;
};
export type MessagesUpdateWithoutAllDestinatairesInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Texte?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ObjetMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    HeureEnvoi?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    EnvoiRealise?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NbPJ?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type MessagesUncheckedUpdateWithoutAllDestinatairesInput = {
    PK_UUID?: Prisma.StringFieldUpdateOperationsInput | string;
    MembreUUID?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    Texte?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    ObjetMessage?: Prisma.StringFieldUpdateOperationsInput | string;
    DateEnvoi?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    HeureEnvoi?: Prisma.NullableIntFieldUpdateOperationsInput | number | null;
    EnvoiRealise?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    NbPJ?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type MessagesCountOutputType = {
    allDestinataires: number;
};
export type MessagesCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allDestinataires?: boolean | MessagesCountOutputTypeCountAllDestinatairesArgs;
};
export type MessagesCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesCountOutputTypeSelect<ExtArgs> | null;
};
export type MessagesCountOutputTypeCountAllDestinatairesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.DestinatairesWhereInput;
};
export type MessagesSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Texte?: boolean;
    ObjetMessage?: boolean;
    DateEnvoi?: boolean;
    HeureEnvoi?: boolean;
    EnvoiRealise?: boolean;
    NbPJ?: boolean;
    allDestinataires?: boolean | Prisma.Messages$allDestinatairesArgs<ExtArgs>;
    _count?: boolean | Prisma.MessagesCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["messages"]>;
export type MessagesSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Texte?: boolean;
    ObjetMessage?: boolean;
    DateEnvoi?: boolean;
    HeureEnvoi?: boolean;
    EnvoiRealise?: boolean;
    NbPJ?: boolean;
}, ExtArgs["result"]["messages"]>;
export type MessagesSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Texte?: boolean;
    ObjetMessage?: boolean;
    DateEnvoi?: boolean;
    HeureEnvoi?: boolean;
    EnvoiRealise?: boolean;
    NbPJ?: boolean;
}, ExtArgs["result"]["messages"]>;
export type MessagesSelectScalar = {
    PK_UUID?: boolean;
    MembreUUID?: boolean;
    Texte?: boolean;
    ObjetMessage?: boolean;
    DateEnvoi?: boolean;
    HeureEnvoi?: boolean;
    EnvoiRealise?: boolean;
    NbPJ?: boolean;
};
export type MessagesOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"PK_UUID" | "MembreUUID" | "Texte" | "ObjetMessage" | "DateEnvoi" | "HeureEnvoi" | "EnvoiRealise" | "NbPJ", ExtArgs["result"]["messages"]>;
export type MessagesInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    allDestinataires?: boolean | Prisma.Messages$allDestinatairesArgs<ExtArgs>;
    _count?: boolean | Prisma.MessagesCountOutputTypeDefaultArgs<ExtArgs>;
};
export type MessagesIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type MessagesIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $MessagesPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Messages";
    objects: {
        allDestinataires: Prisma.$DestinatairesPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        PK_UUID: string;
        MembreUUID: string | null;
        Texte: string | null;
        ObjetMessage: string;
        DateEnvoi: Date | null;
        HeureEnvoi: number | null;
        EnvoiRealise: boolean;
        NbPJ: number;
    }, ExtArgs["result"]["messages"]>;
    composites: {};
};
export type MessagesGetPayload<S extends boolean | null | undefined | MessagesDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$MessagesPayload, S>;
export type MessagesCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<MessagesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: MessagesCountAggregateInputType | true;
};
export interface MessagesDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Messages'];
        meta: {
            name: 'Messages';
        };
    };
    findUnique<T extends MessagesFindUniqueArgs>(args: Prisma.SelectSubset<T, MessagesFindUniqueArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends MessagesFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, MessagesFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends MessagesFindFirstArgs>(args?: Prisma.SelectSubset<T, MessagesFindFirstArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends MessagesFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, MessagesFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends MessagesFindManyArgs>(args?: Prisma.SelectSubset<T, MessagesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends MessagesCreateArgs>(args: Prisma.SelectSubset<T, MessagesCreateArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends MessagesCreateManyArgs>(args?: Prisma.SelectSubset<T, MessagesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends MessagesCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, MessagesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends MessagesDeleteArgs>(args: Prisma.SelectSubset<T, MessagesDeleteArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends MessagesUpdateArgs>(args: Prisma.SelectSubset<T, MessagesUpdateArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends MessagesDeleteManyArgs>(args?: Prisma.SelectSubset<T, MessagesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends MessagesUpdateManyArgs>(args: Prisma.SelectSubset<T, MessagesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends MessagesUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, MessagesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends MessagesUpsertArgs>(args: Prisma.SelectSubset<T, MessagesUpsertArgs<ExtArgs>>): Prisma.Prisma__MessagesClient<runtime.Types.Result.GetResult<Prisma.$MessagesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends MessagesCountArgs>(args?: Prisma.Subset<T, MessagesCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], MessagesCountAggregateOutputType> : number>;
    aggregate<T extends MessagesAggregateArgs>(args: Prisma.Subset<T, MessagesAggregateArgs>): Prisma.PrismaPromise<GetMessagesAggregateType<T>>;
    groupBy<T extends MessagesGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: MessagesGroupByArgs['orderBy'];
    } : {
        orderBy?: MessagesGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, MessagesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMessagesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: MessagesFieldRefs;
}
export interface Prisma__MessagesClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    allDestinataires<T extends Prisma.Messages$allDestinatairesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Messages$allDestinatairesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$DestinatairesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface MessagesFieldRefs {
    readonly PK_UUID: Prisma.FieldRef<"Messages", 'String'>;
    readonly MembreUUID: Prisma.FieldRef<"Messages", 'String'>;
    readonly Texte: Prisma.FieldRef<"Messages", 'String'>;
    readonly ObjetMessage: Prisma.FieldRef<"Messages", 'String'>;
    readonly DateEnvoi: Prisma.FieldRef<"Messages", 'DateTime'>;
    readonly HeureEnvoi: Prisma.FieldRef<"Messages", 'Int'>;
    readonly EnvoiRealise: Prisma.FieldRef<"Messages", 'Boolean'>;
    readonly NbPJ: Prisma.FieldRef<"Messages", 'Int'>;
}
export type MessagesFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where: Prisma.MessagesWhereUniqueInput;
};
export type MessagesFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where: Prisma.MessagesWhereUniqueInput;
};
export type MessagesFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where?: Prisma.MessagesWhereInput;
    orderBy?: Prisma.MessagesOrderByWithRelationInput | Prisma.MessagesOrderByWithRelationInput[];
    cursor?: Prisma.MessagesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MessagesScalarFieldEnum | Prisma.MessagesScalarFieldEnum[];
};
export type MessagesFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where?: Prisma.MessagesWhereInput;
    orderBy?: Prisma.MessagesOrderByWithRelationInput | Prisma.MessagesOrderByWithRelationInput[];
    cursor?: Prisma.MessagesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MessagesScalarFieldEnum | Prisma.MessagesScalarFieldEnum[];
};
export type MessagesFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where?: Prisma.MessagesWhereInput;
    orderBy?: Prisma.MessagesOrderByWithRelationInput | Prisma.MessagesOrderByWithRelationInput[];
    cursor?: Prisma.MessagesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MessagesScalarFieldEnum | Prisma.MessagesScalarFieldEnum[];
};
export type MessagesCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MessagesCreateInput, Prisma.MessagesUncheckedCreateInput>;
};
export type MessagesCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.MessagesCreateManyInput | Prisma.MessagesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MessagesCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    data: Prisma.MessagesCreateManyInput | Prisma.MessagesCreateManyInput[];
    skipDuplicates?: boolean;
};
export type MessagesUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MessagesUpdateInput, Prisma.MessagesUncheckedUpdateInput>;
    where: Prisma.MessagesWhereUniqueInput;
};
export type MessagesUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.MessagesUpdateManyMutationInput, Prisma.MessagesUncheckedUpdateManyInput>;
    where?: Prisma.MessagesWhereInput;
    limit?: number;
};
export type MessagesUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.MessagesUpdateManyMutationInput, Prisma.MessagesUncheckedUpdateManyInput>;
    where?: Prisma.MessagesWhereInput;
    limit?: number;
};
export type MessagesUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where: Prisma.MessagesWhereUniqueInput;
    create: Prisma.XOR<Prisma.MessagesCreateInput, Prisma.MessagesUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.MessagesUpdateInput, Prisma.MessagesUncheckedUpdateInput>;
};
export type MessagesDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
    where: Prisma.MessagesWhereUniqueInput;
};
export type MessagesDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MessagesWhereInput;
    limit?: number;
};
export type Messages$allDestinatairesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.DestinatairesSelect<ExtArgs> | null;
    omit?: Prisma.DestinatairesOmit<ExtArgs> | null;
    include?: Prisma.DestinatairesInclude<ExtArgs> | null;
    where?: Prisma.DestinatairesWhereInput;
    orderBy?: Prisma.DestinatairesOrderByWithRelationInput | Prisma.DestinatairesOrderByWithRelationInput[];
    cursor?: Prisma.DestinatairesWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.DestinatairesScalarFieldEnum | Prisma.DestinatairesScalarFieldEnum[];
};
export type MessagesDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MessagesSelect<ExtArgs> | null;
    omit?: Prisma.MessagesOmit<ExtArgs> | null;
    include?: Prisma.MessagesInclude<ExtArgs> | null;
};
